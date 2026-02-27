import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";
import { cookies } from "next/headers";

export async function GET(req: Request) {
    const session = await auth();
    if (!session || !session.user?.id) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    const userId = session.user.id;
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    if (error || !code) {
        console.error("Twitter OAuth Error:", error);
        return NextResponse.redirect(new URL('/digital-profile?error=twitter_denied', req.url));
    }

    const clientId = process.env.TWITTER_CLIENT_ID;
    const clientSecret = process.env.TWITTER_CLIENT_SECRET;
    const redirectUri = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/digital-profile/twitter-callback`;

    const cookieStore = await cookies();
    const codeVerifier = cookieStore.get("twitter_code_verifier")?.value;

    if (!codeVerifier) {
        return NextResponse.redirect(new URL('/digital-profile?error=twitter_timeout', req.url));
    }

    try {
        // Exchange code for Access Token
        const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

        const params = new URLSearchParams();
        params.append("client_id", clientId!);
        params.append("grant_type", "authorization_code");
        params.append("code", code);
        params.append("redirect_uri", redirectUri);
        params.append("code_verifier", codeVerifier);

        const tokenRes = await fetch("https://api.twitter.com/2/oauth2/token", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Authorization": `Basic ${basicAuth}`
            },
            body: params.toString(),
        });

        const tokenData = await tokenRes.json();
        if (!tokenRes.ok) throw new Error(tokenData.error_description || "Twitter Token exchange failed");

        const accessToken = tokenData.access_token;
        const refreshToken = tokenData.refresh_token;
        const expiresAt = Math.floor(Date.now() / 1000) + tokenData.expires_in;

        // Fetch user info to get Twitter ID
        const userRes = await fetch("https://api.twitter.com/2/users/me", {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const userData = await userRes.json();
        const twitterUserId = userData.data.id;

        // Save to database
        const accountData = {
            userId,
            type: "oauth",
            provider: "twitter-data",
            providerAccountId: twitterUserId,
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_at: expiresAt,
            token_type: "bearer",
            scope: tokenData.scope,
        };

        try {
            await prisma.account.upsert({
                where: {
                    provider_providerAccountId: {
                        provider: "twitter-data",
                        providerAccountId: twitterUserId,
                    }
                },
                update: accountData,
                create: accountData,
            });
        } catch (dbError: any) {
            const supabase = getSupabaseAdmin();
            if (supabase) {
                await supabase.from('Account').upsert({
                    ...accountData,
                    id: crypto.randomUUID(),
                });
            } else {
                throw dbError;
            }
        }

        return NextResponse.redirect(new URL('/digital-profile?connection=success&platform=twitter', req.url));

    } catch (e: any) {
        console.error("Twitter Callback Error:", e);
        return NextResponse.redirect(new URL(`/digital-profile?error=${encodeURIComponent(e.message)}`, req.url));
    }
}
