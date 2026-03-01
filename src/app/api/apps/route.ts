import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";
import { appScanQueue } from "@/lib/queue";

export async function GET(req: Request) {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const riskLevel = searchParams.get("riskLevel");
    const sortBy = searchParams.get("sortBy") || "riskScore";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

    const skip = (page - 1) * limit;

    const where: any = {
        userId,
        AND: [
            search ? { appName: { contains: search, mode: "insensitive" } } : {},
            riskLevel ? { riskLevel: riskLevel as any } : {}
        ]
    };

    try {
        let [apps, total] = await Promise.all([
            prisma.userApp.findMany({
                where,
                orderBy: { [sortBy]: sortOrder },
                skip,
                take: limit,
                include: {
                    _count: {
                        select: { permissions: true }
                    }
                }
            }),
            prisma.userApp.count({ where })
        ]);

        // Fallback: If no scanned apps exist, infer "Assets" from the Vault
        // This provides real, useful data to the user about their digital surface
        if (total === 0 && !search && !riskLevel) {
            const vaultEntries = await (prisma as any).vaultEntry.findMany({
                where: { userId },
                take: 5,
                orderBy: { createdAt: 'desc' }
            });

            if (vaultEntries.length > 0) {
                const inferredApps = vaultEntries.map((entry: any) => ({
                    id: `inf-${entry.id}`,
                    appName: entry.label,
                    appIdentifier: entry.url || "cloud.service.derived",
                    riskScore: entry.riskScore,
                    riskLevel: entry.riskScore < 50 ? "High" : entry.riskScore < 80 ? "Moderate" : "Low",
                    permissionCount: 0,
                    lastScannedAt: entry.updatedAt
                }));

                return NextResponse.json({
                    apps: inferredApps,
                    total: inferredApps.length,
                    page: 1,
                    totalPages: 1,
                    isDerived: true
                });
            }
        }

        return NextResponse.json({
            apps: apps.map(app => ({
                id: app.id,
                appName: app.appName,
                appIdentifier: app.appIdentifier,
                riskScore: app.riskScore,
                riskLevel: app.riskLevel,
                permissionCount: app._count.permissions,
                lastScannedAt: app.lastScannedAt
            })),
            total,
            page,
            totalPages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error("[API] GET Apps Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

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
            return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
        }

        // Add to Redis queue
        await appScanQueue.add(`app-scan-${userId}-${Date.now()}`, {
            userId,
            apps
        });

        return NextResponse.json({ status: "QUEUED" });
    } catch (error) {
        console.error("[API] POST Apps Import Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
