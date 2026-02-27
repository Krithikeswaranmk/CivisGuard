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

    const ip = "127.0.0.1"; // TODO: In production, extract from headers
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex");
    const now = new Date();

    // Sanitize name to remove numbers as per user preference
    const sanitizedName = session.user.name
        ? session.user.name.replace(/[0-9]/g, '')
        : session.user.email?.split('@')[0].replace(/[0-9]/g, '');

    try {
        try {
            await prisma.$transaction([
                prisma.user.update({
                    where: { id: session.user.id },
                    data: {
                        name: sanitizedName,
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
        } catch (dbError) {
            console.warn("[Onboarding] Prisma transaction failed, trying Supabase fallback...");
            const { getSupabaseAdmin } = await import("@/lib/supabase");
            const supabaseAdmin = getSupabaseAdmin();
            if (!supabaseAdmin) throw dbError;

            // Sequential fallback operations
            // 1. Update User (Idempotent)
            const { error: userError } = await supabaseAdmin
                .from("User")
                .update({
                    onboardingCompleted: true,
                    basicMonitoringConsent: data.basicMonitoringConsent,
                    inferenceConsent: data.inferenceConsent,
                    consentVersion: "v1.0",
                    consentTimestamp: now.toISOString(),
                    consentIPHash: ipHash,
                    inferenceConsentVersion: data.inferenceConsent ? "v1.0" : null,
                    inferenceConsentTimestamp: data.inferenceConsent ? now.toISOString() : null,
                })
                .eq("id", session.user.id);
            if (userError) console.error("[Onboarding Fallback] User update error:", userError);

            // 2. Upsert PrivacyScore
            const { error: scoreError } = await supabaseAdmin
                .from("PrivacyScore")
                .upsert({
                    userId: session.user.id,
                    score: 0,
                    factors: {},
                }, { onConflict: 'userId' });
            if (scoreError) console.error("[Onboarding Fallback] PrivacyScore error:", scoreError);

            // 3. Upsert UserConfig
            const { error: configError } = await supabaseAdmin
                .from("UserConfig")
                .upsert({
                    userId: session.user.id,
                    theme: "dark",
                    notifications: true,
                }, { onConflict: 'userId' });
            if (configError) console.error("[Onboarding Fallback] UserConfig error:", configError);

            // 4. Create ScanLog (Check if 'initial' exists)
            const { data: existingScan } = await supabaseAdmin
                .from("ScanLog")
                .select("id")
                .eq("userId", session.user.id)
                .eq("triggeredBy", "initial")
                .maybeSingle();

            if (!existingScan) {
                const { error: scanError } = await supabaseAdmin
                    .from("ScanLog")
                    .insert({
                        id: crypto.randomUUID(),
                        userId: session.user.id,
                        status: "completed",
                        triggeredBy: "initial",
                        completedAt: now.toISOString(),
                    });
                if (scanError) console.error("[Onboarding Fallback] ScanLog error:", scanError);
            }
        }

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Onboarding Error:", error);
        return { error: "Failed to initialize workspace baseline." };
    }
}
