import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(req: Request) {
    const session = await auth();
    if (!session || !session.user?.id) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    const userId = session.user.id;
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const error = url.searchParams.get("error");

    if (error || !code) {
        console.error("Instagram OAuth Error:", error);
        return NextResponse.redirect(new URL('/digital-profile?error=instagram_denied', req.url));
    }

    const clientId = process.env.INSTAGRAM_CLIENT_ID;
    const clientSecret = process.env.INSTAGRAM_CLIENT_SECRET;
    const redirectUri = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/digital-profile/instagram-callback`;

    try {
        // 1. Exchange code for Short-Lived Access Token
        const formData = new FormData();
        formData.append("client_id", clientId!);
        formData.append("client_secret", clientSecret!);
        formData.append("grant_type", "authorization_code");
        formData.append("redirect_uri", redirectUri);
        formData.append("code", code);

        const tokenRes = await fetch("https://api.instagram.com/oauth/access_token", {
            method: "POST",
            body: formData,
        });

        const tokenData = await tokenRes.json();
        if (!tokenRes.ok) throw new Error(tokenData.error_message || "Token exchange failed");

        const shortToken = tokenData.access_token;
        const instagramUserId = tokenData.user_id;

        // 2. Exchange for Long-Lived Access Token (60 days)
        const longTokenRes = await fetch(`https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${clientSecret}&access_token=${shortToken}`);
        const longTokenData = await longTokenRes.json();

        const accessToken = longTokenData.access_token || shortToken;
        const expiresAt = longTokenData.expires_in ? Math.floor(Date.now() / 1000) + longTokenData.expires_in : null;

        // 3. Save to database using same pattern as Google
        const accountData = {
            userId,
            type: "oauth",
            provider: "instagram-data",
            providerAccountId: instagramUserId.toString(),
            access_token: accessToken,
            expires_at: expiresAt,
            token_type: "bearer",
            scope: "user_profile,user_media",
        };

        try {
            await prisma.account.upsert({
                where: {
                    provider_providerAccountId: {
                        provider: "instagram-data",
                        providerAccountId: instagramUserId.toString(),
                    }
                },
                update: accountData,
                create: accountData,
            });
        } catch (dbError: any) {
            // Fallback for Supabase connectivity issues
            const supabase = getSupabaseAdmin();
            if (supabase) {
                await supabase.from('Account').upsert({
                    ...accountData,
                    id: crypto.randomUUID(), // Manual ID for raw SQL/Supabase if needed
                });
            } else {
                throw dbError;
            }
        }

        return NextResponse.redirect(new URL('/digital-profile?connection=success&platform=instagram', req.url));

    } catch (e: any) {
        console.error("Instagram Callback Error:", e);
        return NextResponse.redirect(new URL(`/digital-profile?error=${encodeURIComponent(e.message)}`, req.url));
    }
}
