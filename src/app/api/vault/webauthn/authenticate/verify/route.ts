import { NextResponse } from "next/server";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user.id;
    const { response } = await req.json();

    try {
        const metadata = await (prisma as any).vaultMetadata.findUnique({
            where: { userId },
        });

        if (!metadata || !metadata.currentChallenge) {
            return NextResponse.json({ error: "No active authentication challenge" }, { status: 400 });
        }

        const userCredential = await (prisma as any).webAuthnCredential.findUnique({
            where: { credentialId: response.id },
        });

        if (!userCredential || userCredential.userId !== userId) {
            return NextResponse.json({ error: "Credential not found" }, { status: 400 });
        }

        const verification = await verifyAuthenticationResponse({
            response,
            expectedChallenge: metadata.currentChallenge,
            expectedOrigin: process.env.NEXTAUTH_URL || "http://localhost:3000",
            expectedRPID: process.env.WEBAUTHN_RP_ID || "localhost",
            authenticator: {
                credentialID: Buffer.from(userCredential.credentialId, "base64"),
                credentialPublicKey: Buffer.from(userCredential.publicKey, "base64"),
                counter: Number(userCredential.counter),
            },
        });

        if (verification.verified) {
            // Update counter
            await (prisma as any).webAuthnCredential.update({
                where: { credentialId: response.id },
                data: { counter: verification.authenticationInfo.newCounter },
            });

            // Clear challenge
            await (prisma as any).vaultMetadata.update({
                where: { userId },
                data: { currentChallenge: null },
            });

            return NextResponse.json({ verified: true });
        }

        return NextResponse.json({ verified: false }, { status: 400 });
    } catch (error) {
        console.error("[WebAuthn Auth Verify] Error:", error);
        return NextResponse.json({ error: "Authentication verification failed" }, { status: 500 });
    }
}
