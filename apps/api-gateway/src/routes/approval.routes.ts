import { Router } from "express";
import { decideApproval } from "../controllers/approval.controller";

const router = Router();

router.post("/:requestId", decideApproval);

export default router;
