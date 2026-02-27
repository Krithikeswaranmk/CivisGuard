import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

export async function GET(req: Request) {
    const session = await auth();
    if (!session || !session.user?.id) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    const clientId = process.env.Client_ID;

    if (!clientId || !process.env.Client_Secret) {
        console.error("Missing Google Client ID or Secret");
        return new NextResponse("Server Configuration Error", { status: 500 });
    }

    // Use the same callback path as NextAuth to match what's already registered in Google Console
    const redirectUri = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/digital-profile/google-callback`;

    const scopes = [
        "openid",
        "email",
        "profile",
        "https://www.googleapis.com/auth/youtube.readonly",
        "https://www.googleapis.com/auth/youtube.force-ssl",
        "https://www.googleapis.com/auth/contacts.readonly"
    ].join(" ");

    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.append("client_id", clientId);
    url.searchParams.append("redirect_uri", redirectUri);
    url.searchParams.append("response_type", "code");
    url.searchParams.append("scope", scopes);
    url.searchParams.append("access_type", "offline");
    url.searchParams.append("prompt", "consent");
    url.searchParams.append("state", "digital-profile-connect");

    return NextResponse.redirect(url.toString());
}
