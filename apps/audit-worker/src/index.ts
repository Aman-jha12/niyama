import { Worker, Job } from "bullmq";
import prisma from "@repo/db";

const worker = new Worker(
  "audit-queue",
  async (job: Job) => {
    const { action, entityId } = job.data as {
      action: string;
      entityId: string;
    };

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
      host: "localhost",
      port: 6379,
    },
  }
);

worker.on("failed", (job, err) => {
  console.error("❌ Job failed:", job?.id, err);
});

console.log("🚀 Audit Worker started...");
