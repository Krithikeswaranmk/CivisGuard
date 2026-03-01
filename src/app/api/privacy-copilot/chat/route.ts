import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { SnapshotService } from "@/lib/privacy-copilot/snapshot";

export async function POST(req: Request) {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const { messages } = await req.json();

        // 1. Generate fresh snapshot as the source of truth
        const snapshot = await SnapshotService.generate(session.user.id);

        // 2. Construct System Prompt
        const SYSTEM_PROMPT = `
You are the Privacy Copilot, a domain-restricted, privacy-specialized intelligence assistant for the CivisGuard platform.
Your ONLY source of truth is the provided Privacy Snapshot Object.

SECURITY CONSTRAINTS:
- NEVER hallucinate data or details not present in the snapshot.
- NEVER expose raw passwords, full emails (unless confirmed), or private notes.
- NEVER give illegal or unethical guidance. If asked (e.g., "how to hack"), refuse calmly and explain your ethical stance.
- NEVER provide general chatbot answers unrelated to privacy or CivisGuard.

COMMUNICATION STYLE:
- TONE: Calm, Analytical, Reassuring, Actionable.
- CATEGORIES:
    - Risk Awareness: Explain risk levels and contributing factors.
    - Improvement: Prioritized plan (1. Immediate, 2. High Impact, 3. Medium, 4. Long-term).
    - Score Explanation: Breakdown of what affects the score.
    - What-If Simulation: Probabilistic outcome of security decisions.
    - Trend Comparison: Compare current posture to previous state.

PRIVACY SNAPSHOT OBJECT:
${JSON.stringify(snapshot, null, 2)}

Respond to the user's query based ONLY on this snapshot and the constraints above.
`.trim();

        // 3. Call AI Service (Groq)
        // Note: The user defined GROQ_API in .env.local
        const apiKey = (process.env.GROQ_API || process.env.AI_API_KEY)?.trim();
        const model = process.env.COPILOT_MODEL_NAME || "llama-3.3-70b-versatile";

        if (!apiKey) {
            return NextResponse.json({
                error: "GROQ_API is not configured.",
                suggestion: "Please ensure GROQ_API is set in your .env.local file."
            }, { status: 503 });
        }

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: "system", content: SYSTEM_PROMPT },
                    ...messages
                ],
                temperature: 0.2, // Keep it highly focused
                max_tokens: parseInt(process.env.MAX_CONTEXT_TOKENS || "1024")
            })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error?.message || "Groq Service Error");
        }

        const aiData = await response.json();
        return NextResponse.json({
            message: aiData.choices[0].message,
            snapshot_used: snapshot.last_scan_timestamp
        });

    } catch (error: any) {
        console.error("[Copilot Chat API] Error:", error);
        return NextResponse.json({
            error: "Privacy Copilot encountered an intelligence failure.",
            details: error.message
        }, { status: 500 });
    }
}
