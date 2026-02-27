import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function PATCH(
    request: Request,
) {
    const session = await auth();

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        // Extract ID from URL as Next.js 15 requires awaiting params in dynamic routes if used in layout/page, 
        // but for Route Handlers we can still use the second argument or parse from URL.
        const url = new URL(request.url);
        const id = url.pathname.split('/').slice(-2, -1)[0]; // /api/alerts/[id]/read -> [id]

        if (!id) {
            return NextResponse.json({ error: "Alert ID is required" }, { status: 400 });
        }

        const userId = session.user.id;

        // Update alert ensuring it belongs to the user
        const alert = await (prisma as any).alert.updateMany({
            where: {
                id,
                userId,
            },
            data: {
                isRead: true,
            },
        });

        if (alert.count === 0) {
            return NextResponse.json({ error: "Alert not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error("[API] PATCH Read Alert Error:", error);
        return NextResponse.json({ error: "Failed to update alert" }, { status: 500 });
    }
}
