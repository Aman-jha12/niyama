import prisma from "@repo/db";
import { Request, Response } from "express";
import { auditQueue } from "@repo/queue";
  

// Helper: compare based on operator
const compare = (left: any, op: string, right: any) => {
  // Convert numeric strings to numbers if possible
  const lNum = typeof left === "string" && left.trim() !== "" && !isNaN(Number(left)) ? Number(left) : left;
  const rNum = typeof right === "string" && right.trim() !== "" && !isNaN(Number(right)) ? Number(right) : right;

  const L = typeof lNum === "number" ? lNum : left;
  const R = typeof rNum === "number" ? rNum : right;

  switch (op) {
    case ">":
      return Number(L) > Number(R);
    case "<":
      return Number(L) < Number(R);
    case "=":
    case "==":
      return String(L) === String(R);
    default:
      return false;
  }
};

// Helper: check if rule matches payload
const ruleMatchesPayload = (rule: any, payload: any) => {
  if (!rule.conditions || rule.conditions.length === 0) return false;

  // all conditions must match (AND)
  return rule.conditions.every((cond: any) => {
    const fieldValue = payload?.[cond.field]; // e.g payload.days
    if (fieldValue === undefined) return false;

    return compare(fieldValue, cond.op, cond.value);
  });
};

export const createRequest = async (req: Request, res: Response) => {
  try {
    const { type, userId, payload } = req.body;

    if (!type || !userId || payload == null) {
      return res.status(400).json({
        message: "type, userId, payload are required",
      });
    }

    // ✅ Step 1: Create request
    const createdRequest = await prisma.request.create({
      data: {
        type,
        userId,
        payload,
        status: "PENDING",
      },
    });

    await auditQueue.add("request.created", {
  action: "REQUEST_CREATED",
  entityId: createdRequest.id,
});


    // ✅ Step 2: Fetch rules for this event
    const rules = await prisma.rule.findMany({
      where: { event: "request.created" },
      include: { conditions: true, actions: true },
      orderBy: { createdAt: "desc" },
    });

    // ✅ Step 3: Find first matching rule
    const matchedRule = rules.find((rule) => ruleMatchesPayload(rule, payload));

    // ✅ Step 4: Decide action
    if (matchedRule) {
      const mainAction = matchedRule.actions?.[0]; // v1: take first action

      if (mainAction?.type === "REQUIRE_APPROVAL") {
        // create approval record
        const approval = await prisma.approval.create({
          data: {
            requestId: createdRequest.id,
            status: "PENDING",
          },
        });

        await auditQueue.add("approval.required", {
  action: "APPROVAL_REQUIRED",
  entityId: approval.id,
});

        return res.status(201).json({
          requestId: createdRequest.id,
          status: "PENDING",
          decision: "REQUIRE_APPROVAL",
          approval,
          matchedRuleId: matchedRule.id,
        });
      }

      if (mainAction?.type === "AUTO_APPROVE") {
        // update request status
        const updated = await prisma.request.update({
          where: { id: createdRequest.id },
          data: { status: "APPROVED" },
        });
await auditQueue.add("request.auto_approved", {
  action: "REQUEST_AUTO_APPROVED",
  entityId: createdRequest.id,
});

        return res.status(201).json({
          requestId: updated.id,
          status: updated.status,
          decision: "AUTO_APPROVE",
          matchedRuleId: matchedRule.id,
        });
      }
    }

    // ✅ Step 5: No rule matched → default AUTO_APPROVE
const updated = await prisma.request.update({
  where: { id: createdRequest.id },
  data: { status: "APPROVED" },
});

await auditQueue.add("request.auto_approved", {
  action: "REQUEST_AUTO_APPROVED",
  entityId: updated.id,
});

return res.status(201).json({
  requestId: updated.id,
  status: updated.status,
  decision: "AUTO_APPROVE",
  matchedRuleId: null,
});

  } catch (err) {
    console.error(err);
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
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
