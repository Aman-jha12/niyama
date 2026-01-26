import { Queue } from "bullmq";

const host = process.env.REDIS_HOST || "localhost";
const port = process.env.REDIS_PORT ? Number(process.env.REDIS_PORT) : 6379;

export const auditQueue = new Queue("audit-queue", {
  connection: { host, port },
});
