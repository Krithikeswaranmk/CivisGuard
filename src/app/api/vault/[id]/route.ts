import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function PUT(
    req: Request,
    { params }: { params: { id: string } }
) {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = params;

    try {
        const data = await req.json();
        const entry = await (prisma as any).vaultEntry.updateMany({
            where: { id, userId: session.user.id },
            data: {
                encryptedData: data.encryptedData,
                iv: data.iv,
                authTag: data.authTag,
                riskScore: data.riskScore,
                category: data.category,
                isBreached: data.isBreached,
                expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
            },
        });

        if (entry.count === 0) {
            return NextResponse.json({ error: "Entry not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("[Vault API] PUT Error:", error);
        return NextResponse.json({ error: "Failed to update entry" }, { status: 500 });
    }
}

export async function DELETE(
    _req: Request,
    { params }: { params: { id: string } }
) {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = params;

    try {
        const entry = await (prisma as any).vaultEntry.deleteMany({
            where: { id, userId: session.user.id },
        });

        if (entry.count === 0) {
            return NextResponse.json({ error: "Entry not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("[Vault API] DELETE Error:", error);
        return NextResponse.json({ error: "Failed to delete entry" }, { status: 500 });
    }
}
