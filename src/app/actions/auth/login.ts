"use server";

import { z } from "zod";
import { signIn } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { AuthError } from "next-auth";
import { generateMfaToken } from "@/lib/auth/mfa-token";
import { cookies } from "next/headers";

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
    rememberMe: z.boolean().optional(),
});

export async function login(formData: z.infer<typeof loginSchema>) {
    const validatedFields = loginSchema.safeParse(formData);

    if (!validatedFields.success) {
        return { error: "Invalid fields" };
    }

    const { email, password } = validatedFields.data;
    const ip = "127.0.0.1"; // TODO: Real IP

    // 1. Rate Limiting
    const isWithinLimit = await checkRateLimit(`login:${email}`);
    if (!isWithinLimit) {
        return { error: "Too many login attempts. Please try again later." };
    }

    try {
        // 2. Attempt Sign In
        // This validates password via auth.ts authorize()
        // If MFA enabled, authorize() throws "MFA_REQUIRED"
        await signIn("credentials", {
            email,
            password,
            redirect: false,
        });

        // Log Success
        // Note: user.id is not available here easily unless we verify independently.
        // But auth.ts verified it.
        // We can skip log or approximate.
        await prisma.loginLog.create({
            data: {
                userId: "unknown", // TODO: Get user via findUnique to log correctly? Expensive.
                ipAddress: ip,
                userAgent: "unknown",
                success: true,
            }
        }).catch(() => { });

        return { success: true };

    } catch (error) {
        if (error instanceof AuthError) {
            // Check for MFA Error
            // NextAuth wraps errors, need to check carefully
            const isMfa = (error.cause?.err as Error)?.message === "MFA_REQUIRED" ||
                error.message.includes("MFA_REQUIRED") ||
                (error as any).type === "CallbackRouteError" && (error as any).cause?.err?.toString().includes("MFA_REQUIRED");

            if (isMfa) {
                // Generate Token
                const token = await generateMfaToken(email);

                // Set Cookie
                (await cookies()).set("mfa_pending", token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "strict",
                    maxAge: 300 // 5 mins
                });

                return { error: "MFA_REQUIRED" };
            }

            switch (error.type) {
                case "CredentialsSignin":
                    return { error: "Invalid credentials." };
                default:
                    return { error: "Something went wrong." };
            }
        }
        throw error;
    }
}
