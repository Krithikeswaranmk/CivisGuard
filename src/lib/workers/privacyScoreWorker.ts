import { Worker, Job } from "bullmq";
import { connection } from "../queue";
import { calculateAndSaveScore } from "../utils/scoreEngine";

export const privacyScoreWorker = new Worker(
    "privacy-score",
    async (job: Job) => {
        const { userId } = job.data;
        console.log(`[Worker] Started job ${job.id} via BullMQ`);

        try {
            await calculateAndSaveScore(userId);
            return { success: true };
        } catch (error) {
            console.error(`[Worker] Failed for user ${userId}:`, error);
            throw error;
        }
    },
    { connection }
);

privacyScoreWorker.on("completed", (job) => {
    console.log(`[Worker] Job ${job.id} completed successfully.`);
});

privacyScoreWorker.on("failed", (job, err) => {
    console.log(`[Worker] Job ${job?.id} failed with error: ${err.message}`);
});
