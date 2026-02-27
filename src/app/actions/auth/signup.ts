"use server";

import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { verifyTurnstile } from "@/lib/auth/turnstile";
import * as z from "zod";

const signupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(12),
    turnstileToken: z.string(),
});

export async function signup(formData: z.infer<typeof signupSchema>) {
    console.log("[Signup Action] Starting signup for:", formData.email);

    // 1. Rate Limiting
    try {
        const isWithinLimit = await checkRateLimit(`signup:${formData.email}`);
        if (!isWithinLimit) {
            console.warn("[Signup Action] Rate limit exceeded for:", formData.email);
            return { error: "Too many attempts. Please try again later." };
        }
    } catch (e) {
        console.error("[Signup Action] Rate limit check failed:", e);
        // Continue but log
    }

    // 2. CAPTCHA Verification
    try {
        const isCaptchaValid = await verifyTurnstile(formData.turnstileToken);
        if (!isCaptchaValid) {
            console.warn("[Signup Action] Turnstile verification failed.");
            return { error: "Bot verification failed. Please refresh and try again." };
        }
    } catch (e) {
        console.error("[Signup Action] Turnstile verification error:", e);
        return { error: "Verification service error. Please try again." };
    }

    try {
        // 3. Validation
        const validated = signupSchema.parse(formData);

        // 4. Check if user exists (Generic response to prevent enumeration)
        console.log("[Signup Action] Checking database for existing user...");
        let existingUser = null;
        try {
            existingUser = await prisma.user.findUnique({
                where: { email: validated.email.toLowerCase() },
            });
        } catch (dbError: any) {
            console.warn("[Signup Action] Prisma failed, trying Supabase SDK fallback...");
            console.error("[Signup Action] Prisma Error details:", dbError.message);

            const { getSupabaseAdmin } = await import("@/lib/supabase");
            const supabaseAdmin = getSupabaseAdmin();

            if (!supabaseAdmin) {
                console.error("[Signup Action] Supabase Admin client not available (check SUPABASE_SERVICE_ROLE_KEY)");
                throw dbError;
            }

            const { data, error: sdkError } = await supabaseAdmin
                .from("User")
                .select("*")
                .eq("email", validated.email.toLowerCase())
                .limit(1)
                .maybeSingle();

            if (sdkError) {
                console.error("[Signup Action] Supabase SDK fallback also failed:", {
                    code: sdkError.code,
                    message: sdkError.message,
                    hint: sdkError.hint
                });
                throw dbError; // Re-throw original for the better error message
            }
            existingUser = data;
            if (existingUser) console.log("[Signup Action] Found user via SDK fallback.");
        }

        if (existingUser) {
            console.info("[Signup Action] User already exists.");

            // If user exists but is NOT verified, resend the verification email
            if (!existingUser.emailVerified) {
                console.info("[Signup Action] User is unverified. Resending verification email.");

                // Import email utilities dynamically
                const { generateVerificationToken, sendVerificationEmail } = await import("@/lib/auth/email");

                // Check for existing token or create new one
                const existingToken = await prisma.verificationToken.findFirst({
                    where: { identifier: validated.email.toLowerCase() }
                });

                let token = existingToken?.token;

                if (!token) {
                    token = generateVerificationToken();
                    await prisma.verificationToken.create({
                        data: {
                            identifier: validated.email.toLowerCase(),
                            token: token,
                            expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
                        },
                    });
                }

                await sendVerificationEmail(validated.email, token);
            }

            return { success: true, message: "Verification instructions sent if an account exists." };
        }

        // 5. Hash Password (Argon2id)
        const passwordHash = await hashPassword(validated.password);

        // 6. Create User (unverified)
        console.log("[Signup Action] Creating new user record...");
        let newUser = null;
        try {
            newUser = await prisma.user.create({
                data: {
                    email: validated.email.toLowerCase(),
                    password: passwordHash,
                },
            });
        } catch (dbError) {
            console.warn("[Signup Action] Prisma create failed, trying Supabase SDK fallback...");
            const { getSupabaseAdmin } = await import("@/lib/supabase");
            const supabaseAdmin = getSupabaseAdmin();
            if (!supabaseAdmin) throw dbError;

            const userId = crypto.randomUUID();

            const { data, error: sdkError } = await supabaseAdmin
                .from("User")
                .insert({
                    id: userId,
                    email: validated.email.toLowerCase(),
                    password: passwordHash,
                    updatedAt: new Date().toISOString(),
                })
                .select()
                .single();

            if (sdkError) {
                console.error("[Signup Action] Supabase SDK create also failed:", sdkError);
                throw dbError;
            }
            newUser = data;
        }

        // 7. Generate and save verification token
        const { generateVerificationToken, sendVerificationEmail } = await import("@/lib/auth/email");
        const verificationToken = generateVerificationToken();

        // Store token in database with 24-hour expiry
        try {
            await prisma.verificationToken.create({
                data: {
                    identifier: validated.email.toLowerCase(),
                    token: verificationToken,
                    expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
                },
            });
        } catch (dbError) {
            console.warn("[Signup Action] Prisma token create failed, trying Supabase SDK fallback...");
            const { getSupabaseAdmin } = await import("@/lib/supabase");
            const supabaseAdmin = getSupabaseAdmin();
            if (supabaseAdmin) {
                const { error: sdkError } = await supabaseAdmin
                    .from("VerificationToken")
                    .insert({
                        identifier: validated.email.toLowerCase(),
                        token: verificationToken,
                        expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
                    });

                if (sdkError) {
                    console.error("[Signup Action] Supabase SDK token create failed:", sdkError);
                    // We don't throw here to let the user get the email if possible, 
                    // but usually this means verify will fail later.
                }
            }
        }

        // 8. Send verification email
        const emailResult = await sendVerificationEmail(validated.email, verificationToken);

        if (!emailResult.success) {
            console.warn("[Signup Action] Email sending failed: ", emailResult.error);
            // Still return success to avoid revealing user enumeration
        }

        console.log("[Signup Action] SUCCESS. Verification email sent to:", validated.email);

        return {
            success: true,
            message: "Check your inbox for a verification link."
        };

    } catch (error: any) {
        console.error("[Signup Action] EXCEPTION:", error);

        // Specific message for database connection issues
        if (error.code === 'P1001' || error.message?.includes('Can\'t reach database')) {
            return { error: "Database connection failed. Please check your DATABASE_URL and network." };
        }

        return { error: `An unexpected error occurred: ${error.message || error}` };
    }
}
