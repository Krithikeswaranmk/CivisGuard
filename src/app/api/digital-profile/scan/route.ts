import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";
import { runGoogleIntelligenceScan } from "@/lib/google-intelligence";
import { runInstagramIntelligenceScan } from "@/lib/instagram-intelligence";
import { runTwitterIntelligenceScan } from "@/lib/twitter-intelligence";
import { unifyPlatformData } from "@/lib/cross-platform-analytics";

type JobStatus = {
    id: string;
    userId: string | null;
    stage: string;
    progress: number;
    result?: any;
    error?: string;
};

const JOBS = new Map<string, JobStatus>();

import { runOsintScan } from "@/lib/osint-engine";

export async function POST(req: Request) {
    const session = await auth();
    if (!session || !session.user?.id) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

    const userId = session.user.id;
    const body = await req.json();
    const { email: inputEmail, fullName, handle, phone, domain, timezoneOffset } = body;

    // 1. Fetch tokens for all platforms
    let googleToken = null;
    let instaToken = null;
    let twitterToken = null;

    try {
        const accounts = await prisma.account.findMany({
            where: {
                userId,
                provider: { in: ["google-data", "instagram-data", "twitter-data"] }
            }
        });

        googleToken = accounts.find(a => a.provider === "google-data")?.access_token;
        instaToken = accounts.find(a => a.provider === "instagram-data")?.access_token;
        twitterToken = accounts.find(a => a.provider === "twitter-data")?.access_token;
    } catch (e: any) {
        const supabase = getSupabaseAdmin();
        if (supabase) {
            const { data } = await supabase.from('Account').select('*').eq('userId', userId);
            googleToken = data?.find(a => a.provider === "google-data")?.access_token;
            instaToken = data?.find(a => a.provider === "instagram-data")?.access_token;
            twitterToken = data?.find(a => a.provider === "twitter-data")?.access_token;
        }
    }

    const jobId = crypto.randomUUID();
    const job: JobStatus = { id: jobId, userId, stage: "Queuing multi-platform scan...", progress: 0 };
    JOBS.set(jobId, job);

    // 2. Run Parallel Scans
    (async () => {
        try {
            job.stage = "Connecting to intelligence sources...";
            job.progress = 5;
            JOBS.set(jobId, job);

            const [googleResult, instaResult, twitterResult, osintResult] = await Promise.allSettled([
                googleToken ? runGoogleIntelligenceScan(googleToken, (s, p) => {
                    if (googleToken) {
                        job.stage = `Google: ${s}`;
                        job.progress = 10 + (p * 0.3); // Adjusted weight
                        JOBS.set(jobId, job);
                    }
                }, timezoneOffset) : Promise.resolve(null),

                instaToken ? (async () => {
                    job.stage = "Instagram: Analyzing media...";
                    const res = await runInstagramIntelligenceScan(instaToken, timezoneOffset);
                    job.progress += 15;
                    JOBS.set(jobId, job);
                    return res;
                })() : Promise.resolve(null),

                twitterToken ? (async () => {
                    job.stage = "Twitter: Mapping expression density...";
                    const res = await runTwitterIntelligenceScan(twitterToken, timezoneOffset);
                    job.progress += 15;
                    JOBS.set(jobId, job);
                    return res;
                })() : Promise.resolve(null),

                // ALWAYS run OSINT if at least one identifier is provided
                (fullName || inputEmail || handle || phone || domain) ? (async () => {
                    job.stage = "OSINT: Searching public surface...";
                    const res = await runOsintScan({ email: inputEmail, fullName, handle, phone, domain }, (s, p) => {
                        job.stage = `OSINT: ${s}`;
                        job.progress = 50 + (p * 0.3); // OSINT starts at 50%
                        JOBS.set(jobId, job);
                    });
                    return res;
                })() : Promise.resolve(null)
            ]);

            job.stage = "Unifying platform signals...";
            job.progress = 90;
            JOBS.set(jobId, job);

            const gData = googleResult.status === 'fulfilled' ? googleResult.value : null;
            const iData = instaResult.status === 'fulfilled' ? instaResult.value : null;
            const tData = twitterResult.status === 'fulfilled' ? twitterResult.value : null;
            const oData = osintResult.status === 'fulfilled' ? osintResult.value : null;

            // 3. Unify!
            const finalResult = unifyPlatformData(gData, iData, tData, oData);

            // 4. PERSIST to Database for High-Fidelity Restoration
            try {
                await prisma.digitalProfileScan.create({
                    data: {
                        userId,
                        data: JSON.stringify(finalResult)
                    }
                });
            } catch (persistError) {
                console.error("Failed to persist digital profile scan:", persistError);
            }

            job.result = finalResult;
            job.progress = 100;
            job.stage = "done";
            JOBS.set(jobId, job);
        } catch (e: any) {
            console.error("Scan Job Error:", e);
            job.error = e?.message || "unknown";
            job.stage = "failed";
            JOBS.set(jobId, job);
        }
    })();

    return NextResponse.json({ jobId });
}

export async function GET(req: Request) {
    const url = new URL(req.url);
    const jobId = url.searchParams.get("jobId");
    if (!jobId) return NextResponse.json({ error: "jobId required" }, { status: 400 });

    const session = await auth();
    if (!session || !session.user?.id) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

    const job = JOBS.get(jobId);
    if (!job) return NextResponse.json({ error: "job not found" }, { status: 404 });

    if (job.userId && job.userId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(job);
}
