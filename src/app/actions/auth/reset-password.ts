"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { hashPassword } from "@/lib/auth/password";

const resetPasswordSchema = z.object({
    password: z.string().min(8),
    token: z.string().min(1),
});

export async function resetPassword(token: string, password: string) {
    const validatedFields = resetPasswordSchema.safeParse({ token, password });

    if (!validatedFields.success) {
        return { error: "Invalid input." };
    }

    const { token: validToken, password: validPassword } = validatedFields.data;
    const ip = "127.0.0.1"; // TODO request ip

    // 1. Rate Limiting (by IP since we don't have email yet)
    // Actually we can limit by token usage? But token is secret.
    // Limit by IP for general abuse.
    const isWithinLimit = await checkRateLimit(`reset-password:${ip}`); // Simplified
    if (!isWithinLimit) {
        return { error: "Too many requests. Please try again later." };
    }

    try {
        // 2. Find Token
        // Token is stored in `token` field, identifier is `reset:email`
        const storedToken = await prisma.verificationToken.findUnique({
            where: { token: validToken },
        });

        if (!storedToken) {
            return { error: "Invalid or expired link." };
        }

        // 3. Check Expiration
        if (new Date() > storedToken.expires) {
            await prisma.verificationToken.delete({ where: { token: validToken } });
            return { error: "Link has expired. Please request a new one." };
        }

        // 4. Extract Email
        if (!storedToken.identifier.startsWith("reset:")) {
            return { error: "Invalid token type." };
        }
        const email = storedToken.identifier.replace("reset:", "");

        // 5. Update User Password
        const hashedPassword = await hashPassword(validPassword);

        await prisma.user.update({
            where: { email },
            data: { password: hashedPassword },
        });

        // 6. Delete Token
        await prisma.verificationToken.delete({
            where: { token: validToken },
        });

        return { success: true };

    } catch (error) {
        console.error("Reset Password Error:", error);
        return { error: "Something went wrong." };
    }
}
