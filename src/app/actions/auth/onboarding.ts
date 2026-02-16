"use server";

import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { revalidatePath } from "next/cache";

export async function submitOnboarding(data: {
    basicMonitoringConsent: boolean;
    inferenceConsent: boolean;
}) {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    try {
        const ip = "127.0.0.1"; // TODO: In production, extract from headers
        const ipHash = crypto.createHash("sha256").update(ip).digest("hex");
        const now = new Date();

        await prisma.$transaction([
            prisma.user.update({
                where: { id: session.user.id },
                data: {
                    onboardingCompleted: true,
                    basicMonitoringConsent: data.basicMonitoringConsent,
                    inferenceConsent: data.inferenceConsent,
                    consentVersion: "v1.0",
                    consentTimestamp: now,
                    consentIPHash: ipHash,
                    inferenceConsentVersion: data.inferenceConsent ? "v1.0" : null,
                    inferenceConsentTimestamp: data.inferenceConsent ? now : null,
                },
            }),
            prisma.privacyScore.create({
                data: {
                    userId: session.user.id,
                    score: 0,
                    factors: {},
                },
            }),
            prisma.userConfig.create({
                data: {
                    userId: session.user.id,
                    theme: "dark",
                    notifications: true,
                },
            }),
            prisma.scanLog.create({
                data: {
                    userId: session.user.id,
                    status: "completed",
                    triggeredBy: "initial",
                    completedAt: now,
                },
            }),
        ]);

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Onboarding Error:", error);
        return { error: "Failed to initialize workspace baseline." };
    }
}
