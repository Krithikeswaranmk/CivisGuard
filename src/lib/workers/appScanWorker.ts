import { Worker, Job } from "bullmq";
import { prisma } from "../prisma";
import { connection } from "../queue";
import { io } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";
const socket = io(SOCKET_URL);

const permissionRiskMap: Record<string, number> = {
    CAMERA: 15,
    MICROPHONE: 20,
    LOCATION_BACKGROUND: 25,
    CONTACTS: 20,
    SMS: 30,
    STORAGE: 10,
    BLUETOOTH: 8,
    NOTIFICATIONS: 5
};

export const appScanWorker = new Worker(
    "app-scan",
    async (job: Job) => {
        const { userId, apps } = job.data;

        console.log(`[Worker] Starting app scan for user ${userId}, batch size: ${apps.length}`);

        for (const appData of apps) {
            const { appIdentifier, appName, permissions: rawPermissions } = appData;

            try {
                // 1. Normalize and map permissions
                const processedPermissions = rawPermissions.map((p: string) => {
                    const normalized = p.toUpperCase().trim();
                    const riskWeight = permissionRiskMap[normalized] || 5;
                    return {
                        name: normalized,
                        riskWeight,
                        isSensitive: riskWeight >= 20
                    };
                });

                // 2. Risk Calculation
                const totalScore = processedPermissions.reduce((sum: number, p: any) => sum + p.riskWeight, 0);

                // 3. Risk Classification
                let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
                if (totalScore <= 20) riskLevel = "LOW";
                else if (totalScore <= 50) riskLevel = "MEDIUM";
                else if (totalScore <= 75) riskLevel = "HIGH";
                else riskLevel = "CRITICAL";

                // 4. Anomaly Detection (Surveillance Risk)
                const hasLocationBackground = processedPermissions.some((p: any) => p.name === "LOCATION_BACKGROUND");
                const hasSMS = processedPermissions.some((p: any) => p.name === "SMS");
                const metadata: any = {};

                if (hasLocationBackground && hasSMS) {
                    metadata.surveillanceRisk = "Potential Surveillance Risk";
                }

                // 5. Database Persistence (Transaction)
                await prisma.$transaction(async (tx) => {
                    // Upsert UserApp
                    const userApp = await tx.userApp.upsert({
                        where: {
                            userId_appIdentifier: {
                                userId,
                                appIdentifier
                            }
                        },
                        update: {
                            appName,
                            riskScore: totalScore,
                            riskLevel,
                            lastScannedAt: new Date(),
                            appCategory: metadata.surveillanceRisk || null
                        },
                        create: {
                            userId,
                            appIdentifier,
                            appName,
                            riskScore: totalScore,
                            riskLevel,
                            lastScannedAt: new Date(),
                            appCategory: metadata.surveillanceRisk || null
                        }
                    });

                    // Delete old permissions and add new ones
                    await tx.appPermission.deleteMany({
                        where: { appId: userApp.id }
                    });

                    await tx.appPermission.createMany({
                        data: processedPermissions.map((p: any) => ({
                            appId: userApp.id,
                            name: p.name,
                            riskWeight: p.riskWeight,
                            isSensitive: p.isSensitive
                        }))
                    });
                });

            } catch (err) {
                console.error(`[Worker] Error processing app ${appIdentifier}:`, err);
            }
        }

        // 6. Emit via Socket.io
        socket.emit("apps_updated", { userId });
        console.log(`[Worker] Completed scan for user ${userId}`);
    },
    {
        connection,
        concurrency: 2,
        limiter: {
            max: 10,
            duration: 1000
        }
    }
);

appScanWorker.on("failed", (job, err) => {
    console.error(`[Worker] Job ${job?.id} failed:`, err);
});
