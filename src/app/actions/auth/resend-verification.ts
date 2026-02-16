"use server";

import { prisma } from "@/lib/prisma";
import { generateVerificationToken, sendVerificationEmail } from "@/lib/auth/email";
import { checkRateLimit } from "@/lib/auth/rate-limit";

export async function resendVerificationEmail(email: string) {
    if (!email) {
        return { error: "Email is required" };
    }

    try {
        // 1. Rate Limiting
        const isWithinLimit = await checkRateLimit(`resend:${email}`);
        if (!isWithinLimit) {
            return { error: "Please wait a few minutes before trying again." };
        }

        // 2. Check if user exists
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });

        if (!user) {
            // Return success to avoid user enumeration
            return { success: true, message: "If an account exists, a new link has been sent." };
        }

        if (user.emailVerified) {
            return { error: "This email is already verified. Please login." };
        }

        // 3. Generate new token
        const newToken = generateVerificationToken();

        // 4. Update or create token record
        // First delete any existing tokens for this email to keep it clean
        await prisma.verificationToken.deleteMany({
            where: { identifier: email.toLowerCase() },
        });

        await prisma.verificationToken.create({
            data: {
                identifier: email.toLowerCase(),
                token: newToken,
                expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
            },
        });

        // 5. Send email
        const emailResult = await sendVerificationEmail(email, newToken);

        if (!emailResult.success) {
            return { error: emailResult.error || "Failed to send email. Please try again later." };
        }

        return { success: true, message: "Verification link sent!" };

    } catch (error) {
        console.error("[Resend Action] Error:", error);
        return { error: "An unexpected error occurred." };
    }
}
