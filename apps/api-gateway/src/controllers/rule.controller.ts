import prisma from "@repo/db";
import { Request, Response } from "express";
import { auditQueue } from "@repo/queue";


export const createRule = async (req: Request, res: Response) => {
  try {
    const { event, conditions, actions } = req.body;

    if (!event || !Array.isArray(conditions) || !Array.isArray(actions)) {
      return res.status(400).json({
        message: "event, conditions (array), actions (array) are required",
      });
    }

    const rule = await prisma.rule.create({
      data: {
        event,
        conditions: {
          create: conditions.map((c: any) => ({
            field: c.field,
            op: c.op,
            value: String(c.value),
          })),
        },
        actions: {
          create: actions.map((a: any) => ({
            type: a.type,
            value: a.value ?? null,
          })),
        },
      },
      include: {
        conditions: true,
        actions: true,
      },
    });

await auditQueue.add("rule.created", {
  action: "RULE_CREATED",
  entityId: rule.id,
});


    return res.status(201).json(rule);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllRules = async (_req: Request, res: Response) => {
  try {
    const rules = await prisma.rule.findMany({
      include: { conditions: true, actions: true },
      orderBy: { createdAt: "desc" },
    });

    return res.json(rules);
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};
