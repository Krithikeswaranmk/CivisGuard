import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const session = await auth();
    if (!session || !session.user?.id) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

    try {
        const latestScan = await prisma.digitalProfileScan.findFirst({
            where: { userId: session.user.id },
            orderBy: { createdAt: 'desc' }
        });

        if (!latestScan) {
            return NextResponse.json({ found: false });
        }

        return NextResponse.json({
            found: true,
            data: JSON.parse(latestScan.data),
            createdAt: latestScan.createdAt
        });
    } catch (error) {
        console.error("Failed to fetch latest digital profile scan:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
