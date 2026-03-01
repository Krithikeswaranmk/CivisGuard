import { NextResponse } from "next/server";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user.id;

    try {
        const userCredentials = await (prisma as any).webAuthnCredential.findMany({
            where: { userId },
        });

        const options = await generateAuthenticationOptions({
            rpID: process.env.WEBAUTHN_RP_ID || "localhost",
            allowCredentials: userCredentials.map((cred: any) => ({
                id: cred.credentialId,
                type: "public-key",
                transports: JSON.parse(cred.transports || "[]"),
            })),
            userVerification: "preferred",
        });

        // Store challenge for authentication
        await (prisma as any).vaultMetadata.update({
            where: { userId },
            data: { currentChallenge: options.challenge },
        });

        return NextResponse.json(options);
    } catch (error) {
        console.error("[WebAuthn Auth Options] Error:", error);
        return NextResponse.json({ error: "Failed to generate authentication options" }, { status: 500 });
    }
}
