import { Worker, Job } from "bullmq";
import prisma from "@repo/db";

const REDIS_HOST = process.env.REDIS_HOST || "localhost";
const REDIS_PORT = process.env.REDIS_PORT ? Number(process.env.REDIS_PORT) : 6379;

type AuditJobData = {
  action: string;
  entityId: string;
};

const worker = new Worker(
  "audit-queue",
  async (job: Job<AuditJobData>) => {
    const { action, entityId } = job.data;

    await prisma.auditLog.create({
      data: {
        action,
        entityId,
      },
    });

    console.log(`✅ Audit saved: ${action} (${entityId})`);
  },
  {
    connection: {
      host: REDIS_HOST,
      port: REDIS_PORT,
    },
  }
);

worker.on("failed", (job, err) => {
  console.error("❌ Job failed:", job?.id, err);
});

worker.on("completed", (job) => {
  console.log(`🎉 Job completed: ${job.id}`);
});

console.log("🚀 Audit Worker started...");
console.log(`🔌 Redis connected at ${REDIS_HOST}:${REDIS_PORT}`);
