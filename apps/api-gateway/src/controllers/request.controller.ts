import prisma from "@repo/db";
import { Request, Response } from "express";

export const createRequest = async (req: Request, res: Response) => {
  try {
    const { type, userId, payload } = req.body;

    if (!type || !userId || payload == null) {
      return res.status(400).json({
        message: "type, userId, payload are required",
      });
    }

    const request = await prisma.request.create({
      data: {
        type,
        userId,
        payload,
        status: "PENDING",
      },
    });

    return res.status(201).json(request);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getRequestById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    const request = await prisma.request.findUnique({
      where: { id },
      include: { approval: true, user: true },
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    return res.json(request);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

