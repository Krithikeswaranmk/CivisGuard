import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { IntelligenceBridge } from "@/lib/intelligence/bridge";

export async function GET() {
    const session = await auth();

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const health = await IntelligenceBridge.getGlobalHealth(session.user.id);

        // Map bridge output to what the dashboard components expect
        return NextResponse.json({
            totalScore: health.totalScore,
            breakdown: health.breakdown,
            isInitialized: health.isInitialized,
            status: "READY" // Always return READY if we have a bridge calculation
        });
    } catch (error) {
        console.error("[API] Privacy Score Fetch Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
