import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { IntelligenceBridge } from "@/lib/intelligence/bridge";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const signals = await IntelligenceBridge.getSignals(session.user.id);
        return NextResponse.json(signals);
    } catch (error: any) {
        console.error("[Signals API] Error:", error);
        return NextResponse.json({ error: "Failed to fetch signals" }, { status: 500 });
    }
}
