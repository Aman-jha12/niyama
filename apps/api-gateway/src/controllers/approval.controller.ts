import prisma from "@repo/db";
import { Request, Response } from "express";
import { auditQueue } from "@repo/queue";

export const decideApproval = async (req: Request, res: Response) => {
  try {
    const requestId = req.params.requestId as string;
    const { approverId, decision } = req.body;

    if (!approverId || !decision) {
      return res.status(400).json({
        message: "approverId and decision are required",
      });
    }

    if (!["APPROVED", "REJECTED"].includes(decision)) {
      return res.status(400).json({
        message: "decision must be APPROVED or REJECTED",
      });
    }

    // 1) Find approval for request
    const approval = await prisma.approval.findUnique({
      where: { requestId },
    });

    if (!approval) {
      return res.status(404).json({ message: "Approval not found for request" });
    }

    if (approval.status !== "PENDING") {
      return res.status(400).json({
        message: `Approval already ${approval.status}`,
      });
    }

    // 2) Validate approver exists
    const approver = await prisma.user.findUnique({
      where: { id: approverId },
    });

    if (!approver) {
      return res
        .status(400)
        .json({ message: "Invalid approverId (user not found)" });
    }

    // 3) Update approval
    const updatedApproval = await prisma.approval.update({
      where: { requestId },
      data: {
        status: decision,
        approverId,
      },
    });

    // 4) Update request + audit depending on decision
    if (decision === "APPROVED") {
      await prisma.request.update({
        where: { id: requestId },
        data: { status: "APPROVED" },
      });

      await auditQueue.add("approval.approved", {
        action: "APPROVAL_APPROVED",
        entityId: updatedApproval.id,
      });
    }

    if (decision === "REJECTED") {
      await prisma.request.update({
        where: { id: requestId },
        data: { status: "PENDING" }, // later we can add "REJECTED"
      });

      await auditQueue.add("approval.rejected", {
        action: "APPROVAL_REJECTED",
        entityId: updatedApproval.id,
      });
    }

    return res.json({
      message: "Decision recorded",
      approval: updatedApproval,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
