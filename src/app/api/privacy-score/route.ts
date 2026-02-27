import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function GET() {
    const session = await auth();

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const score = await prisma.privacyScore.findUnique({
            where: { userId: session.user.id },
            select: {
                totalScore: true,
                appRisk: true,
                policyRisk: true,
                behaviorRisk: true,
                brokerRisk: true,
                updatedAt: true,
            },
        });

        if (!score) {
            return NextResponse.json({ status: "NOT_READY" });
        }

        return NextResponse.json({
            totalScore: score.totalScore,
            breakdown: {
                appRisk: score.appRisk,
                policyRisk: score.policyRisk,
                behaviorRisk: score.behaviorRisk,
                brokerRisk: score.brokerRisk,
            },
            lastUpdated: score.updatedAt,
        });
    } catch (error) {
        console.error("[API] Privacy Score Fetch Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
