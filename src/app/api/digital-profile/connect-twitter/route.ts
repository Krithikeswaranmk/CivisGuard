import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { cookies } from "next/headers";
import crypto from "crypto";

export async function GET(req: Request) {
    const session = await auth();
    if (!session || !session.user?.id) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    const clientId = process.env.TWITTER_CLIENT_ID;

    if (!clientId || !process.env.TWITTER_CLIENT_SECRET) {
        console.error("Missing Twitter Client ID or Secret");
        return new NextResponse("Server Configuration Error", { status: 500 });
    }

    const redirectUri = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/digital-profile/twitter-callback`;

    // Twitter OAuth 2.0 PKCE
    const state = crypto.randomBytes(16).toString("hex");
    const codeVerifier = crypto.randomBytes(32).toString("hex");
    const codeChallenge = crypto
        .createHash("sha256")
        .update(codeVerifier)
        .digest("base64")
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");

    // Store verifier in cookie for the callback
    const cookieStore = await cookies();
    cookieStore.set("twitter_code_verifier", codeVerifier, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 10 // 10 minutes
    });

    const url = new URL("https://twitter.com/i/oauth2/authorize");
    url.searchParams.append("response_type", "code");
    url.searchParams.append("client_id", clientId);
    url.searchParams.append("redirect_uri", redirectUri);
    url.searchParams.append("scope", "tweet.read users.read follows.read");
    url.searchParams.append("state", state);
    url.searchParams.append("code_challenge", codeChallenge);
    url.searchParams.append("code_challenge_method", "S256");

    return NextResponse.redirect(url.toString());
}
