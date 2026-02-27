import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function GET() {
    const session = await auth();

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const history = await prisma.privacyScoreHistory.findMany({
            where: { userId: session.user.id },
            orderBy: { createdAt: 'asc' },
            select: {
                totalScore: true,
                createdAt: true,
            },
            take: 30, // Limit to last 30 entries for performance
        });

        const formattedHistory = history.map(h => ({
            date: h.createdAt.toISOString().split('T')[0],
            score: h.totalScore,
        }));

        return NextResponse.json(formattedHistory);
    } catch (error) {
        console.error("[API] Privacy History Fetch Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
