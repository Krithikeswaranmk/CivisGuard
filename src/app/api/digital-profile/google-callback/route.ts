import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";
import crypto from 'crypto';

export async function GET(req: Request) {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const error = url.searchParams.get("error");

    if (error || !code) {
        return NextResponse.redirect(new URL('/digital-profile?error=oauth_rejected', req.url));
    }

    const session = await auth();
    if (!session || !session.user?.id) {
        return NextResponse.redirect(new URL('/login', req.url));
    }
    const userId = session.user.id;

    const clientId = process.env.Client_ID;
    const clientSecret = process.env.Client_Secret;
    // Must match the redirect_uri used in connect-google exactly
    const redirectUri = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/digital-profile/google-callback`;

    // Exchange code for tokens
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            code,
            client_id: clientId!,
            client_secret: clientSecret!,
            redirect_uri: redirectUri,
            grant_type: "authorization_code",
        }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
        console.error("Failed to exchange token:", tokenData);
        return NextResponse.redirect(new URL('/digital-profile?error=token_exchange_failed', req.url));
    }

    const { access_token, refresh_token, expires_in, id_token, token_type, scope } = tokenData;

    // Get user info from Google to get the providerAccountId (Google ID)
    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: {
            Authorization: `Bearer ${access_token}`
        }
    });
    const profileData = await profileResponse.json();
    const providerAccountId = profileData.id;

    if (!providerAccountId) {
        return NextResponse.redirect(new URL('/digital-profile?error=profile_fetch_failed', req.url));
    }

    const expires_at = Math.floor(Date.now() / 1000) + expires_in;

    const accountData = {
        userId,
        type: "oauth",
        provider: "google-data",
        providerAccountId,
        access_token,
        refresh_token: refresh_token || null, // Might not get a new refresh token if not first time
        expires_at,
        token_type,
        scope,
        id_token
    };

    try {
        // Try Prisma first
        const existingAccount = await prisma.account.findUnique({
            where: {
                provider_providerAccountId: {
                    provider: "google-data",
                    providerAccountId
                }
            }
        });

        if (existingAccount) {
            // Only update fields that we receive (preserve existing refresh token if missing)
            const updateData: any = { access_token, expires_at };
            if (refresh_token) updateData.refresh_token = refresh_token;

            await prisma.account.update({
                where: { id: existingAccount.id },
                data: updateData
            });
        } else {
            await prisma.account.create({ data: accountData });
        }
    } catch (e: any) {
        // Fallback to Supabase
        if (e.code === 'P1001' || e.message?.includes('database server')) {
            const supabase = getSupabaseAdmin();
            if (supabase) {
                const { data: existing } = await supabase
                    .from("Account")
                    .select("id, refresh_token")
                    .eq("provider", "google-data")
                    .eq("providerAccountId", providerAccountId)
                    .single();

                if (existing) {
                    const updateData: any = { access_token, expires_at };
                    if (refresh_token) updateData.refresh_token = refresh_token;

                    await supabase
                        .from("Account")
                        .update(updateData)
                        .eq("id", existing.id);
                } else {
                    await supabase
                        .from("Account")
                        .insert({ ...accountData, id: crypto.randomUUID() });
                }
            }
        } else {
            console.error("Database save failed:", e);
        }
    }

    // Redirect back to digital profile
    return NextResponse.redirect(new URL('/digital-profile', req.url));
}
