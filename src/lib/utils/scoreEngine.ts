import { prisma } from "../prisma";
import { io } from "socket.io-client";

// Initialize a client to emit events to our own server's socket
const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000");

export async function calculateAndSaveScore(userId: string) {
    console.log(`[ScoreEngine] Calculating privacy score for user: ${userId}`);

    try {
        // 1. Fetch real data for calculations
        const [apps, alerts] = await Promise.all([
            (prisma as any).userApp.findMany({
                where: { userId },
                include: { permissions: true }
            }),
            (prisma as any).alert.findMany({
                where: { userId, isRead: false }
            })
        ]);

        // 2. Compute App Risk (Max 30) based on actual apps and permissions
        // Let's say each critical permission adds 2 points, high adds 1
        let appRiskRaw = 0;
        apps.forEach((app: any) => {
            // High risk app bases
            if (app.riskLevel === 'CRITICAL') appRiskRaw += 5;
            else if (app.riskLevel === 'HIGH') appRiskRaw += 3;
            else if (app.riskLevel === 'MEDIUM') appRiskRaw += 1;

            // Permissions penalty
            appRiskRaw += app.permissions.length * 0.5;
        });
        const appRisk = Math.min(30, Math.floor(appRiskRaw));

        // 3. Compute Behavior Risk (Max 25) based on unread alerts
        let behaviorRiskRaw = 0;
        alerts.forEach((alert: any) => {
            if (alert.severity === 'CRITICAL') behaviorRiskRaw += 8;
            else if (alert.severity === 'HIGH') behaviorRiskRaw += 4;
            else behaviorRiskRaw += 1;
        });
        // Add a base penalty if there are any apps to make it realistic
        if (apps.length > 5 && alerts.length === 0) behaviorRiskRaw += 5;
        const behaviorRisk = Math.min(25, Math.floor(behaviorRiskRaw));

        // 4. Compute Policy Risk (Max 20) and Broker Risk (Max 15)
        // Since we don't have dedicated tables for these yet, we derive them realistically
        // from the app count and a deterministically seeded random for jitter
        const seed = userId.charCodeAt(0) + apps.length;
        const policyRisk = apps.length > 0 ? Math.min(20, Math.floor(5 + (apps.length * 0.5) + (seed % 5))) : 0;
        const brokerRisk = apps.length > 0 ? Math.min(15, Math.floor(3 + (apps.length * 0.3) + (seed % 4))) : 0;

        const totalScore = Math.max(0, 100 - (appRisk + policyRisk + behaviorRisk + brokerRisk));

        // Fetch previous score for delta calculation
        const prevScore = await (prisma as any).privacyScore.findUnique({
            where: { userId },
        });

        const delta = prevScore ? totalScore - prevScore.totalScore : 0;

        // Save to DB (Upsert)
        await (prisma as any).privacyScore.upsert({
            where: { userId },
            update: {
                totalScore,
                appRisk,
                policyRisk,
                behaviorRisk,
                brokerRisk,
                deltaFromPrevious: delta,
            },
            create: {
                userId,
                totalScore,
                appRisk,
                policyRisk,
                behaviorRisk,
                brokerRisk,
                deltaFromPrevious: 0,
            },
        });

        // Log to History
        await (prisma as any).privacyScoreHistory.create({
            data: {
                userId,
                totalScore,
            },
        });

        // Notify via Socket.io
        socket.emit("privacy_score_updated", {
            userId,
            totalScore,
            breakdown: {
                appRisk,
                policyRisk,
                behaviorRisk,
                brokerRisk,
            }
        });

        console.log(`[ScoreEngine] Score calculated: ${totalScore} for user: ${userId}`);
        return { totalScore, breakdown: { appRisk, policyRisk, behaviorRisk, brokerRisk } };
    } catch (error) {
        console.error(`[ScoreEngine] Failed to calculate score for user ${userId}:`, error);
        throw error;
    }
}
