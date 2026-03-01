import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { SnapshotService } from "@/lib/privacy-copilot/snapshot";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const snapshot = await SnapshotService.generate(session.user.id);
        return NextResponse.json(snapshot);
    } catch (error: any) {
        console.error("[Copilot Snapshot API] Error:", error);
        return NextResponse.json({ error: "Failed to generate privacy snapshot" }, { status: 500 });
    }
}
