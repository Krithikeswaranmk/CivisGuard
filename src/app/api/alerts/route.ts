import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function GET(request: Request) {
    const session = await auth();

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const severity = searchParams.get("severity");
        const unreadOnly = searchParams.get("unreadOnly") === "true";

        const userId = session.user.id;
        const skip = (page - 1) * limit;

        const where: any = {
            userId,
            ...(severity && { severity }),
            ...(unreadOnly && { isRead: false }),
        };

        const [alerts, total, unreadCount] = await Promise.all([
            (prisma as any).alert.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            (prisma as any).alert.count({ where }),
            (prisma as any).alert.count({ where: { userId, isRead: false } }),
        ]);

        return NextResponse.json({
            alerts,
            total,
            unreadCount,
        });

    } catch (error) {
        console.error("[API] GET Alerts Error:", error);
        return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 });
    }
}
