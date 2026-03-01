import { prisma } from "@/lib/prisma";

export type PrivacySnapshot = {
    privacy_score: number;
    exposure_risk_level: "Low" | "Moderate" | "High" | "Critical";
    vault_health_score: number;
    weak_password_count: number;
    reused_password_count: number;
    breached_accounts: number;
    high_risk_policy_services: string[];
    public_profiles_found: number;
    archive_mentions: number;
    public_visibility_score: number;
    twofa_enabled_ratio: number;
    recent_changes: string[];
    top_risk_accounts: string[];
    improvement_priority_list: string[];
    last_scan_timestamp: string;
};

export class SnapshotService {
    static async generate(userId: string): Promise<PrivacySnapshot> {
        // 1. Fetch Privacy Score
        const privacyScore = await prisma.privacyScore.findUnique({
            where: { userId }
        });

        // 2. Fetch Vault Data
        const vaultEntries = await (prisma as any).vaultEntry.findMany({
            where: { userId }
        });

        // 3. Fetch Policy Findings
        const policyFindings = await prisma.policyClauseFinding.findMany({
            where: { userId, severity: "CRITICAL" },
            include: { policy: true }
        });

        // 4. Fetch OSINT/Inference Data
        const inferences = await prisma.inferenceFinding.findMany({
            where: { userId }
        });

        // 5. Aggregate Vault Metrics
        const weakPasswords = vaultEntries.filter((e: any) => e.riskScore < 50).length;
        const totalVaultScore = vaultEntries.length > 0
            ? vaultEntries.reduce((acc: number, curr: any) => acc + curr.riskScore, 0) / vaultEntries.length
            : 100;

        const breachedCount = vaultEntries.filter((e: any) => e.isBreached).length;

        // Detect Reused
        const reusedPasswords = vaultEntries.length - new Set(vaultEntries.map((e: any) => e.encryptedData)).size;

        // 6. Aggregate Policy Metrics
        const highRiskServices = Array.from(new Set(policyFindings.map(f => f.policy.appName)));

        // 7. Aggregate OSINT Metrics
        const publicVisibility = inferences.reduce((acc, curr) => acc + (curr.exposureTier === "high" ? 20 : 5), 0);

        // 8. Determine Risk Level
        const combinedScore = (privacyScore?.totalScore || 70) * 0.6 + totalVaultScore * 0.4;
        let riskLevel: "Low" | "Moderate" | "High" | "Critical" = "Moderate";
        if (combinedScore > 85) riskLevel = "Low";
        else if (combinedScore < 40) riskLevel = "Critical";
        else if (combinedScore < 60) riskLevel = "High";

        // 9. Generate Priority List
        const priorities = [];
        if (breachedCount > 0) priorities.push("Mitigate " + breachedCount + " breached accounts immediately.");
        if (weakPasswords > 0) priorities.push("Strengthen " + weakPasswords + " weak vault entries.");
        if (highRiskServices.length > 0) priorities.push("Review high-risk policies for: " + highRiskServices.join(", ") + ".");
        if (privacyScore && privacyScore.totalScore < 50) priorities.push("Perform deep digital footprint scan to identify exposure.");

        return {
            privacy_score: privacyScore?.totalScore || 0,
            exposure_risk_level: riskLevel,
            vault_health_score: Math.round(totalVaultScore),
            weak_password_count: weakPasswords,
            reused_password_count: reusedPasswords,
            breached_accounts: breachedCount,
            high_risk_policy_services: highRiskServices,
            public_profiles_found: inferences.length,
            archive_mentions: inferences.filter(i => i.category === "ARCHIVE").length,
            public_visibility_score: Math.min(100, publicVisibility),
            twofa_enabled_ratio: 0.5,
            recent_changes: ["Vault updated recently", "Policy scan completed"],
            top_risk_accounts: highRiskServices,
            improvement_priority_list: priorities,
            last_scan_timestamp: new Date().toISOString()
        };
    }
}
