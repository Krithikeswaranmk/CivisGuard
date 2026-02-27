import { NextResponse } from "next/server";
import { protectRoute } from "@/lib/utils/routeProtection";
import { PolicyEngine } from "@/lib/policy-engine";

export async function POST(req: Request) {
    try {
        await protectRoute();
        const { text, options } = await req.json();

        // Validate: Manual text needs 100 chars; URLs just need a basic link structure
        const isUrlMode = options?.mode === 'url';
        if (!text || (isUrlMode ? !text.includes('.') : text.length < 100)) {
            return NextResponse.json({
                error: isUrlMode ? "Invalid URL provided." : "Insufficient document length for analysis."
            }, { status: 400 });
        }

        // Execute PIE Pipeline
        const result = await PolicyEngine.analyze(text, options);

        return NextResponse.json(result);
    } catch (error: any) {
        console.error("PIE_ANALYSIS_ERROR:", error);
        return NextResponse.json({ error: "Failed to process legal intelligence." }, { status: 500 });
    }
}
