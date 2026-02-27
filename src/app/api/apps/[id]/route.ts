import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { id } = params;

    try {
        const app = await prisma.userApp.findFirst({
            where: {
                id,
                userId // Security: Ensure it belongs to the user
            },
            include: {
                permissions: true
            }
        });

        if (!app) {
            return NextResponse.json({ error: "App not found" }, { status: 404 });
        }

        return NextResponse.json({
            id: app.id,
            appName: app.appName,
            appIdentifier: app.appIdentifier,
            riskScore: app.riskScore,
            riskLevel: app.riskLevel,
            permissions: app.permissions.map(p => ({
                name: p.name,
                isSensitive: p.isSensitive,
                riskWeight: p.riskWeight
            })),
            lastScannedAt: app.lastScannedAt
        });
    } catch (error) {
        console.error("[API] GET App Detail Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
