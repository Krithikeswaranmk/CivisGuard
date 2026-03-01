import { prisma } from "@/lib/prisma";

export interface SignalMesh {
    id: string;
    type: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    label: string;
    description: string;
    timestamp: string;
}

export class IntelligenceBridge {
    /**
     * Aggregates real-time health data across all modules
     */
    static async getGlobalHealth(userId: string) {
        const [score, vaultEntries, inferences, policyFindings] = await Promise.all([
            prisma.privacyScore.findUnique({ where: { userId } }),
            (prisma as any).vaultEntry.findMany({ where: { userId } }),
            prisma.inferenceFinding.findMany({ where: { userId } }),
            prisma.policyClauseFinding.count({ where: { userId, severity: "CRITICAL" } })
        ]);

        const vaultHealth = vaultEntries.length > 0
            ? Math.round(vaultEntries.reduce((acc: number, curr: any) => acc + curr.riskScore, 0) / vaultEntries.length)
            : 100;

        const exposureLevel = inferences.length > 10 ? "HIGH" : inferences.length > 5 ? "MODERATE" : "LOW";

        let calculatedScore = score?.totalScore || 0;
        let breakdown = {
            appRisk: score?.appRisk || 0,
            policyRisk: score?.policyRisk || 0,
            behaviorRisk: score?.behaviorRisk || 0,
            brokerRisk: score?.brokerRisk || 0,
        };

        if (!score) {
            // Live fallback calculation based on available raw data
            // This ensures the console is NEVER empty if the user has any data
            const vaultImpact = Math.max(0, 100 - vaultHealth);
            const exposureImpact = inferences.length * 5;
            const policyImpact = policyFindings * 10;

            calculatedScore = Math.max(0, 100 - (vaultImpact * 0.4 + exposureImpact * 0.3 + policyImpact * 0.3));

            // Map live signals to the breakdown vectors
            breakdown = {
                appRisk: Math.min(30, Math.floor(vaultImpact * 0.5)),
                policyRisk: Math.min(20, policyImpact),
                behaviorRisk: Math.min(25, exposureImpact),
                brokerRisk: Math.min(15, Math.floor(exposureImpact * 0.5)),
            };
        }

        return {
            totalScore: Math.round(calculatedScore),
            breakdown,
            vaultHealth,
            exposureLevel,
            criticalFindings: policyFindings,
            isInitialized: !!score
        };
    }

    /**
     * Fetches real signals for the 'Signal Mesh' / Sidebar
     */
    static async getSignals(userId: string): Promise<SignalMesh[]> {
        // In a real app, this would query an audit log or event stream
        // For now, we'll derive them from real database state transitions
        const [vault, inferences] = await Promise.all([
            (prisma as any).vaultEntry.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: 3
            }),
            prisma.inferenceFinding.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                take: 2
            })
        ]);

        const signals: SignalMesh[] = [];

        vault.forEach((entry: any) => {
            signals.push({
                id: `v-${entry.id}`,
                type: entry.riskScore < 50 ? "HIGH" : "LOW",
                label: "Vault Sync",
                description: `Credential for ${entry.category || 'Asset'} secured in vault.`,
                timestamp: entry.createdAt.toISOString()
            });
        });

        inferences.forEach((inf: any) => {
            signals.push({
                id: `i-${inf.id}`,
                type: inf.exposureTier === "high" ? "CRITICAL" : "MEDIUM",
                label: "Identity Vector",
                description: `New exposure identified: ${inf.category}`,
                timestamp: inf.createdAt.toISOString()
            });
        });

        return signals.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }
}
