import prisma from "@repo/db";
import { auditQueue } from "@repo/queue";
import { Request, Response } from "express";

export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, role } = req.body;

    if (!name || !role) {
      return res.status(400).json({ message: "name and role are required" });
    }

    const user = await prisma.user.create({
      data: { name, role },
    });

    // ✅ audit log job (async)
    await auditQueue.add("user.created", {
      action: "USER_CREATED",
      entityId: user.id,
    });

    return res.status(201).json(user);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });

    return res.json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
