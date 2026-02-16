"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { generateVerificationToken, sendPasswordResetEmail } from "@/lib/auth/email";

const forgotSchema = z.object({
    email: z.string().email(),
});

export async function requestPasswordReset(email: string) {
    const validatedFields = forgotSchema.safeParse({ email });

    if (!validatedFields.success) {
        return { error: "Invalid email address." };
    }

    const { email: validEmail } = validatedFields.data;

    // 1. Rate Limiting
    const isWithinLimit = await checkRateLimit(`forgot-password:${validEmail}`);
    if (!isWithinLimit) {
        return { error: "Too many requests. Please try again later." };
    }

    try {
        // 2. Find User
        const user = await prisma.user.findUnique({
            where: { email: validEmail.toLowerCase() },
        });

        // 3. Handle User Not Found (Silent failure to prevent enumeration)
        if (!user) {
            // Simulate delay to match success case?
            // Optional but good for security.
            await new Promise(resolve => setTimeout(resolve, 500));
            return { success: true };
        }

        // 4. Generate Token
        const token = generateVerificationToken();
        const expires = new Date(new Date().getTime() + 15 * 60 * 1000); // 15 mins

        // 5. Store Token
        // Use `reset:${email}` as identifier to distinguish from email verification
        const identifier = `reset:${validEmail.toLowerCase()}`;

        // Remove existing reset tokens for this user?
        // identifiers are unique in prisma schema for `VerificationToken`? 
        // @@unique([identifier, token]) -> Multiple tokens allowed per identifier.
        // It's cleaner to delete old ones but not strictly required.
        // But if we want to invalidate old links, we should delete.
        await prisma.verificationToken.deleteMany({
            where: { identifier },
        });

        await prisma.verificationToken.create({
            data: {
                identifier,
                token,
                expires,
            },
        });

        // 6. Send Email
        const emailResult = await sendPasswordResetEmail(validEmail, token);

        if (!emailResult.success) {
            // If email fails, return error? Or silent?
            // If we return error, user knows account exists (maybe).
            // Better to return generic error.
            return { error: "Something went wrong. Please try again." };
        }

        return { success: true };

    } catch (error) {
        console.error("Forgot Password Error:", error);
        return { error: "Something went wrong." };
    }
}
