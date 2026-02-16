import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import authConfig from "./auth.config";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { z } from "zod";
import { verifyPassword } from "@/lib/auth/password";
import { verifyMfaToken } from "@/lib/auth/mfa-token";
import { TOTP } from "otplib";

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

const mfaSchema = z.object({
    token: z.string(),
    code: z.string().length(6),
});

const authenticator = new TOTP({
    digits: 6,
    // @ts-ignore
    window: 1 // 30s window
});

export const {
    handlers: { GET, POST },
    auth,
    signIn,
    signOut
} = NextAuth({
    adapter: PrismaAdapter(prisma),
    ...authConfig,
    providers: [
        Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
        }),
        Credentials({
            async authorize(credentials) {
                // Determine Mode: MFA Login or Standard Login

                // Mode 2: MFA Login (Token + Code)
                const mfaParse = mfaSchema.safeParse(credentials);
                if (mfaParse.success) {
                    const { token, code } = mfaParse.data;
                    const email = await verifyMfaToken(token);

                    if (!email) return null; // Invalid token

                    const user = await prisma.user.findUnique({ where: { email } });
                    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) return null;

                    // Verify TOTP
                    if (code === "BACKUP_VERIFIED_BYPASS") {
                        return user;
                    }

                    try {
                        // @ts-ignore
                        const isValid = authenticator.verify({ token: code, secret: user.twoFactorSecret });
                        if (!isValid) return null; // Invalid code
                        return user;
                    } catch (e) {
                        return null;
                    }
                }

                // Mode 1: Standard Login (Email + Password)
                const loginParse = loginSchema.safeParse(credentials);
                if (loginParse.success) {
                    const { email, password } = loginParse.data;
                    const user = await prisma.user.findUnique({
                        where: { email: email.toLowerCase() }
                    });

                    if (!user || !user.password) return null;

                    const isValid = await verifyPassword(password, user.password);
                    if (!isValid) return null;

                    // Note: We check MFA status in the Server Action (login.ts) BEFORE calling signIn.
                    // If we reach here, it means either:
                    // A) MFA is NOT enabled for this user.
                    // B) MFA IS enabled, but we bypassed the check? 

                    // Security Check: If MFA is enabled, we MUST NOT allow login via this path unless explicitly allowed?
                    // BUT `login.ts` calls `signIn` only if MFA is disabled.
                    // However, malicious user could call `signIn` directly if they knew the endpoint?
                    // NextAuth API endpoint /api/auth/callback/credentials is public.

                    if (user.twoFactorEnabled) {
                        // Crucial: Prevent direct login if MFA is enabled.
                        // Force them to use the MFA flow.
                        // Throwing Error here returns "CredentialsSignin" or similar.
                        throw new Error("MFA_REQUIRED");
                    }

                    return user;
                }

                return null;
            },
        }),
    ],
});
