import { NextResponse } from "next/server";
import { alertsQueue } from "@/lib/queue";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
    const session = await auth();

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { type, severity, title, description, metadata } = body;

        if (!type || !severity || !title || !description) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const userId = session.user.id;

        // Enqueue job
        await alertsQueue.add(`alert-${userId}-${Date.now()}`, {
            userId,
            type,
            severity,
            title,
            description,
            metadata,
        });

        return NextResponse.json({ status: "QUEUED" });

    } catch (error) {
        console.error("[API] POST Generate Alert Error:", error);
        return NextResponse.json({ error: "Failed to queue alert" }, { status: 500 });
    }
}
