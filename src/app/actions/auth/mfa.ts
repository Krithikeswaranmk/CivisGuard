"use server";

import { signIn } from "@/lib/auth/auth";
import { cookies } from "next/headers";
import { verifyMfaToken } from "@/lib/auth/mfa-token";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { AuthError } from "next-auth";

export async function verifyMfa(code: string, isBackup: boolean = false) {
    // 1. Get Token
    const cookieStore = await cookies();
    const token = cookieStore.get("mfa_pending")?.value;

    if (!token) return { error: "Session expired. Please login again." };

    // 2. Verify Token
    const email = await verifyMfaToken(token);
    if (!email) return { error: "Session expired." };

    try {
        if (isBackup) {
            // Verify Backup Code
            const user = await prisma.user.findUnique({ where: { email } });
            if (!user) return { error: "User not found." };

            // Backup codes are stored as SHA256 hashes
            const codeHash = crypto.createHash("sha256").update(code).digest("hex");

            const codeIndex = user.backupCodes.indexOf(codeHash);
            if (codeIndex === -1) {
                // To avoid timing attacks, we could simulate work, but Argon2 is not used here.
                return { error: "Invalid backup code." };
            }

            // Remove used code
            const newCodes = [...user.backupCodes];
            newCodes.splice(codeIndex, 1);

            await prisma.user.update({
                where: { id: user.id },
                data: { backupCodes: newCodes }
            });

            // Login with bypass
            await signIn("credentials", {
                token,
                code: "BACKUP_VERIFIED_BYPASS",
                redirect: false
            });
        } else {
            // TOTP Login
            await signIn("credentials", {
                token,
                code,
                redirect: false
            });
        }

        // Cleanup Cookie
        cookieStore.delete("mfa_pending");

        return { success: true };

    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return { error: "Invalid code." };
                default:
                    return { error: "Authentication failed." };
            }
        }
        console.error("MFA Error:", error);
        return { error: "Something went wrong." };
    }
}
