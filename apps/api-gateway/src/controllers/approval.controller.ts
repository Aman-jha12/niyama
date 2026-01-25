import prisma from "@repo/db";
import { Request, Response } from "express";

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

    // 2) Update approval
const approver = await prisma.user.findUnique({
  where: { id: approverId }
});

if (!approver) {
  return res.status(400).json({ message: "Invalid approverId (user not found)" });
}



    const updatedApproval = await prisma.approval.update({
      where: { requestId },
      data: {
        status: decision,
        approverId,
      },
    });

    // 3) Update request status if approved
    if (decision === "APPROVED") {
      await prisma.request.update({
        where: { id: requestId },
        data: { status: "APPROVED" },
      });
    }

    // Optional: if rejected, keep request pending or mark as rejected
    if (decision === "REJECTED") {
      await prisma.request.update({
        where: { id: requestId },
        data: { status: "PENDING" }, // you can also use "REJECTED" later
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
