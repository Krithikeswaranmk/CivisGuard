import { NextResponse } from "next/server";
import { privacyScoreQueue } from "@/lib/queue";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { calculateAndSaveScore } from "@/lib/utils/scoreEngine";

export async function POST() {
    const session = await auth();

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const userId = session.user.id;

        // Security: Prevent recalculation spam (Rate limit: 1 job per 30 seconds)
        const lastScore = await (prisma as any).privacyScore.findUnique({
            where: { userId },
            select: { updatedAt: true }
        });

        if (lastScore) {
            const now = new Date();
            const lastUpdated = new Date(lastScore.updatedAt);
            const diffSeconds = (now.getTime() - lastUpdated.getTime()) / 1000;

            if (diffSeconds < 30) {
                return NextResponse.json(
                    { error: "Neural audit cooldown active. Please wait 30 seconds." },
                    { status: 429 }
                );
            }
        }

        // Enqueue background job with timeout fallback
        try {
            await Promise.race([
                privacyScoreQueue.add(`recalculate-${userId}`, { userId }),
                new Promise((_, reject) => setTimeout(() => reject(new Error("Redis Timeout")), 3000))
            ]);
            return NextResponse.json({ status: "QUEUED" });
        } catch (queueError) {
            console.warn("[API] Redis unreachable, falling back to synchronous audit:", queueError);

            // Fallback: Calculate synchronously if Redis is blocked
            // This ensures the feature works even in restricted network environments
            await calculateAndSaveScore(userId);
            return NextResponse.json({ status: "COMPLETED", mode: "FALLBACK" });
        }

    } catch (error) {
        console.error("[API] Privacy Score Recalculate Error:", error);
        return NextResponse.json({ error: "Failed to process audit" }, { status: 500 });
    }
}
