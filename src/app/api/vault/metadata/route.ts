import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const metadata = await (prisma as any).vaultMetadata.findUnique({
            where: { userId: session.user.id },
        });
        return NextResponse.json(metadata);
    } catch (error) {
        console.error("[Vault Metadata API] GET Error:", error);
        return NextResponse.json({ error: "Failed to fetch metadata" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const data = await req.json();
        const metadata = await (prisma as any).vaultMetadata.upsert({
            where: { userId: session.user.id },
            update: {
                masterSalt: data.masterSalt,
                recoveryBlob: data.recoveryBlob,
                pinHash: data.pinHash,
                autoLockDelay: data.autoLockDelay,
            },
            create: {
                userId: session.user.id,
                masterSalt: data.masterSalt,
                recoveryBlob: data.recoveryBlob,
                pinHash: data.pinHash,
                autoLockDelay: data.autoLockDelay || 300,
            },
        });
        return NextResponse.json(metadata);
    } catch (error) {
        console.error("[Vault Metadata API] POST Error:", error);
        return NextResponse.json({ error: "Failed to save metadata" }, { status: 500 });
    }
}
