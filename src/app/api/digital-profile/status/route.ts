import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(req: Request) {
    const session = await auth();
    if (!session || !session.user?.id) {
        return NextResponse.json({
            hasGoogleData: false,
            hasInstagramData: false,
            hasTwitterData: false
        }, { status: 401 });
    }

    const userId = session.user.id;

    try {
        const accounts = await prisma.account.findMany({
            where: {
                userId,
                provider: {
                    in: ["google-data", "instagram-data", "twitter-data"]
                }
            },
            select: { provider: true }
        });

        const status = {
            hasGoogleData: accounts.some(a => a.provider === "google-data"),
            hasInstagramData: accounts.some(a => a.provider === "instagram-data"),
            hasTwitterData: accounts.some(a => a.provider === "twitter-data")
        };

        return NextResponse.json(status);
    } catch (e: any) {
        // Fallback for Supabase connectivity issues
        if (e.code === 'P1001' || e.message?.includes('database server')) {
            const supabase = getSupabaseAdmin();
            if (supabase) {
                const { data } = await supabase
                    .from('Account')
                    .select('provider')
                    .eq('userId', userId)
                    .in('provider', ["google-data", "instagram-data", "twitter-data"]);

                const status = {
                    hasGoogleData: data?.some(a => a.provider === "google-data") ?? false,
                    hasInstagramData: data?.some(a => a.provider === "instagram-data") ?? false,
                    hasTwitterData: data?.some(a => a.provider === "twitter-data") ?? false
                };
                return NextResponse.json(status);
            }
        }
        return NextResponse.json({
            hasGoogleData: false,
            hasInstagramData: false,
            hasTwitterData: false
        });
    }
}
