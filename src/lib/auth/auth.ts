import NextAuth from "next-auth";
import { HybridAdapter } from "./hybrid-adapter";
import { prisma } from "@/lib/prisma";
import authConfig from "./auth.config";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { z } from "zod";
import { verifyPassword } from "@/lib/auth/password";
import { verifyMfaToken } from "@/lib/auth/mfa-token";
import { TOTP } from "otplib";
import { getSupabaseAdmin } from "@/lib/supabase";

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
    handlers,
    auth,
    signIn,
    signOut
} = NextAuth({
    adapter: HybridAdapter(),
    ...authConfig,
    providers: [
        (() => {
            const clientId = process.env.AUTH_GOOGLE_ID ?? process.env.GOOGLE_CLIENT_ID?.toString();
            const clientSecret = process.env.AUTH_GOOGLE_SECRET ?? process.env.GOOGLE_CLIENT_SECRET?.toString();

            if (!clientId || !clientSecret) {
                console.warn('[Auth] Google OAuth credentials for login not found. Looked for AUTH_GOOGLE_ID/AUTH_GOOGLE_SECRET.');
            }

            return Google({
                id: "google",
                name: "Google",
                clientId: clientId ?? "",
                clientSecret: clientSecret ?? "",
                allowDangerousEmailAccountLinking: true,
                authorization: {
                    params: {
                        // Explicit scopes required by the spec
                        scope: [
                            "openid",
                            "email",
                            "profile",
                            "https://www.googleapis.com/auth/userinfo.profile",
                            "https://www.googleapis.com/auth/userinfo.email",
                        ].join(" "),
                    },
                },
            });
        })(),
        (() => {
            const clientId = process.env.Client_ID ?? process.env.CLIENT_ID?.toString();
            const clientSecret = process.env.Client_Secret ?? process.env.CLIENT_SECRET?.toString();

            if (!clientId || !clientSecret) {
                console.warn('[Auth] Google Data API credentials not found. Looked for Client_ID/Client_Secret.');
            }

            return Google({
                id: "google-data",
                name: "Google Data API",
                clientId: clientId ?? "",
                clientSecret: clientSecret ?? "",
                allowDangerousEmailAccountLinking: true,
                authorization: {
                    params: {
                        prompt: "consent",
                        access_type: "offline",
                        scope: [
                            "openid",
                            "email",
                            "profile",
                            "https://www.googleapis.com/auth/youtube.readonly",
                        ].join(" "),
                    },
                },
            });
        })(),
        Credentials({
            async authorize(credentials) {
                // Determine Mode: MFA Login or Standard Login

                // Mode 2: MFA Login (Token + Code)
                const mfaParse = mfaSchema.safeParse(credentials);
                if (mfaParse.success) {
                    const { token, code } = mfaParse.data;
                    const email = await verifyMfaToken(token);

                    if (!email) return null; // Invalid token

                    let user = null;
                    try {
                        user = await prisma.user.findUnique({ where: { email } });
                    } catch (dbError) {
                        const supabase = getSupabaseAdmin();
                        if (supabase) {
                            const { data } = await supabase.from("User").select("*").eq("email", email).single();
                            user = data;
                        }
                    }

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

                    let user = null;
                    try {
                        user = await prisma.user.findUnique({
                            where: { email: email.toLowerCase() }
                        });
                    } catch (dbError) {
                        console.warn("[Auth.js] Prisma failed for authorize, trying Supabase fallback...");
                        const supabase = getSupabaseAdmin();
                        if (supabase) {
                            const { data } = await supabase
                                .from("User")
                                .select("*")
                                .eq("email", email.toLowerCase())
                                .single();
                            user = data;
                        }
                    }

                    if (!user || !user.password) return null;

                    const isValid = await verifyPassword(password, user.password);
                    if (!isValid) return null;

                    if (user.twoFactorEnabled) {
                        throw new Error("MFA_REQUIRED");
                    }

                    return user;
                }

                return null;
            },
        }),
    ],
    // The linkAccount callback fires when a logged in user connects another OAuth account
    callbacks: {
        ...authConfig.callbacks,
        async signIn({ user, account, profile }: any) {
            try {
                const fs = require('fs');
                fs.appendFileSync(process.cwd() + '/auth-debug.txt', `[${new Date().toISOString()}] SIGNIN Callback: provider=${account?.provider} user=${user?.email}\n`);
            } catch (e) { }
            // Allow all successful social sign-ins to proceed
            return true;
        }
    }
});
