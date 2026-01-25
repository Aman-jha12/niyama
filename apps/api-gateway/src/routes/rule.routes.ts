import { Router } from "express";
import { createRule, getAllRules } from "../controllers/rule.controller";

const router = Router();

router.post("/", createRule);
router.get("/", getAllRules);

export default router;
