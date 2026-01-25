import prisma from "@repo/db";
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

    return res.status(201).json(user);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllUsers = async (_req: Request, res: Response) => {
  try{
    const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  return res.json(users);
}
  catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};