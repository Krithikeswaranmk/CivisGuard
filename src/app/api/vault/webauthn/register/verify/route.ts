import { NextResponse } from "next/server";
import { verifyRegistrationResponse } from "@simplewebauthn/server";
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
            return NextResponse.json({ error: "No active registration challenge" }, { status: 400 });
        }

        const verification = await verifyRegistrationResponse({
            response,
            expectedChallenge: metadata.currentChallenge,
            expectedOrigin: process.env.NEXTAUTH_URL || "http://localhost:3000",
            expectedRPID: process.env.WEBAUTHN_RP_ID || "localhost",
        });

        if (verification.verified && verification.registrationInfo) {
            const { credentialID, credentialPublicKey, counter } = verification.registrationInfo;

            // Store credential
            await (prisma as any).webAuthnCredential.create({
                data: {
                    userId,
                    credentialId: btoa(String.fromCharCode(...credentialID)),
                    publicKey: btoa(String.fromCharCode(...credentialPublicKey)),
                    counter,
                    transports: JSON.stringify(response.response.transports || []),
                },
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
        console.error("[WebAuthn Register Verify] Error:", error);
        return NextResponse.json({ error: "Verification failed" }, { status: 500 });
    }
}
