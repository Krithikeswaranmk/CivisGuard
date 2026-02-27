import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

export async function GET(req: Request) {
    const session = await auth();
    if (!session || !session.user?.id) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    const clientId = process.env.INSTAGRAM_CLIENT_ID;

    if (!clientId || !process.env.INSTAGRAM_CLIENT_SECRET) {
        console.error("Missing Instagram Client ID or Secret");
        return new NextResponse("Server Configuration Error", { status: 500 });
    }

    // Callback URL must be registered in Meta Developer Portal
    const redirectUri = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/digital-profile/instagram-callback`;

    // Using Instagram Basic Display API
    const url = new URL("https://api.instagram.com/oauth/authorize");
    url.searchParams.append("client_id", clientId);
    url.searchParams.append("redirect_uri", redirectUri);
    url.searchParams.append("scope", "user_profile,user_media");
    url.searchParams.append("response_type", "code");
    url.searchParams.append("state", "instagram-connect");

    return NextResponse.redirect(url.toString());
}
