import { NextResponse } from "next/server";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/auth";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id || !session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const userEmail = session.user.email;

    try {
        // Fetch existing credentials to exclude them
        const userCredentials = await (prisma as any).webAuthnCredential.findMany({
            where: { userId },
        });

        const options = await generateRegistrationOptions({
            rpName: process.env.WEBAUTHN_RP_NAME || "CivisGuard Vault",
            rpID: process.env.WEBAUTHN_RP_ID || "localhost",
            userID: new TextEncoder().encode(userId),
            userName: userEmail,
            attestationType: "none",
            excludeCredentials: userCredentials.map((cred: any) => ({
                id: cred.credentialId,
                type: "public-key",
                transports: JSON.parse(cred.transports || "[]"),
            })),
            authenticatorSelection: {
                residentKey: "preferred",
                userVerification: "preferred",
            },
        });

        // Store challenge in vault metadata
        await (prisma as any).vaultMetadata.upsert({
            where: { userId },
            update: { currentChallenge: options.challenge },
            create: { userId, currentChallenge: options.challenge, masterSalt: "" }, // masterSalt will be set during enrollment if not exists
        });

        return NextResponse.json(options);
    } catch (error) {
        console.error("[WebAuthn Options] Error:", error);
        return NextResponse.json({ error: "Failed to generate registration options" }, { status: 500 });
    }
}
