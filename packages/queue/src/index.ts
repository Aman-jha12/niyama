import { Queue } from "bullmq";

export const auditQueue = new Queue("audit-queue", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});
