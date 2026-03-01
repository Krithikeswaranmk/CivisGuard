import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const entries = await (prisma as any).vaultEntry.findMany({
            where: { userId: session.user.id },
            orderBy: { updatedAt: "desc" },
        });
        return NextResponse.json(entries);
    } catch (error) {
        console.error("[Vault API] GET Error:", error);
        return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const data = await req.json();
        let entry;
        try {
            // Attempt with full schema
            entry = await (prisma as any).vaultEntry.create({
                data: {
                    userId: session.user.id,
                    encryptedData: data.encryptedData,
                    iv: data.iv,
                    authTag: data.authTag,
                    riskScore: data.riskScore || 0,
                    category: data.category,
                    isBreached: data.isBreached || false,
                    lastPasswordChange: new Date(),
                    expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
                },
            });
        } catch (innerError) {
            console.error("[Vault API] Initial save failed, trying fallback:", innerError);
            // Fallback: Save without lastPasswordChange in case column or type is missing
            entry = await (prisma as any).vaultEntry.create({
                data: {
                    userId: session.user.id,
                    encryptedData: data.encryptedData,
                    iv: data.iv,
                    authTag: data.authTag,
                    riskScore: data.riskScore || 0,
                    category: data.category,
                    isBreached: data.isBreached || false,
                    expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
                },
            });
        }
        return NextResponse.json(entry);
    } catch (error: any) {
        console.error("[Vault API] POST Error:", error);
        return NextResponse.json({
            error: "Vault deposition failed. Ensure database synchronization is complete.",
            details: error.message
        }, { status: 500 });
    }
}
