import { Worker, Job } from "bullmq";
import { connection } from "../queue";
import { prisma } from "../prisma";
import { io } from "socket.io-client";

// Initialize a client to emit events to our own server's socket
const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000");

export const alertsWorker = new Worker(
    "alerts",
    async (job: Job) => {
        const { userId, type, severity, title, description, metadata } = job.data;

        console.log(`[AlertsWorker] Processing alert for user: ${userId}, type: ${type}`);

        try {
            // 1. Validate user exists
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) {
                console.error(`[AlertsWorker] User ${userId} not found.`);
                return { success: false, error: "User not found" };
            }

            // 2. Prevent duplicate alerts (same type + metadata within last 5 minutes)
            const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
            const existingAlert = await (prisma as any).alert.findFirst({
                where: {
                    userId,
                    type,
                    metadata: metadata ? { equals: metadata } : undefined,
                    createdAt: { gte: fiveMinutesAgo },
                },
            });

            if (existingAlert) {
                console.log(`[AlertsWorker] Duplicate alert detected for user ${userId}. Skipping.`);
                return { success: true, skipped: true };
            }

            // 3. Create alert in DB
            const alert = await (prisma as any).alert.create({
                data: {
                    userId,
                    type,
                    severity,
                    title,
                    description,
                    metadata,
                },
            });

            // 4. Emit via Socket.io
            socket.emit("new_alert", {
                id: alert.id,
                severity: alert.severity,
                title: alert.title,
                createdAt: alert.createdAt,
            });

            console.log(`[AlertsWorker] Alert created and emitted for user ${userId}: ${alert.id}`);
            return { success: true, alertId: alert.id };

        } catch (error) {
            console.error(`[AlertsWorker] Error processing job ${job.id}:`, error);
            throw error;
        }
    },
    { connection }
);

alertsWorker.on("completed", (job) => {
    console.log(`[AlertsWorker] Job ${job.id} completed successfully.`);
});

alertsWorker.on("failed", (job, err) => {
    console.error(`[AlertsWorker] Job ${job?.id} failed with error: ${err.message}`);
});
