import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { appScanQueue } from "@/lib/queue";

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    try {
        const body = await req.json();
        const { apps } = body;

        if (!Array.isArray(apps) || apps.length === 0) {
            return NextResponse.json({ error: "Invalid payload: apps must be a non-empty array" }, { status: 400 });
        }

        // Validate payload size (max 100 apps per import)
        if (apps.length > 100) {
            return NextResponse.json({ error: "Payload too large: max 100 apps per import" }, { status: 400 });
        }

        // Sanitize each app entry
        const sanitizedApps = apps.map((app: any) => ({
            appIdentifier: String(app.appIdentifier || "").trim(),
            appName: String(app.appName || "").trim(),
            permissions: Array.isArray(app.permissions)
                ? app.permissions.map((p: any) => String(p).toUpperCase().trim()).filter(Boolean)
                : []
        })).filter(a => a.appIdentifier && a.appName);

        if (sanitizedApps.length === 0) {
            return NextResponse.json({ error: "No valid apps in payload" }, { status: 400 });
        }

        // Add to Redis queue
        await appScanQueue.add(`app-scan-${userId}-${Date.now()}`, {
            userId,
            apps: sanitizedApps
        });

        return NextResponse.json({ status: "QUEUED", count: sanitizedApps.length });
    } catch (error) {
        console.error("[API] POST Apps Import Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
