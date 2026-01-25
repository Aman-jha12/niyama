import { Router } from "express";
import userRoutes from "./user.routes";
import ruleRoutes from "./rule.routes";
import requestRoutes from "./request.routes";
import approvalRoutes from "./approval.routes";



const router = Router();

router.use("/users", userRoutes);
router.use("/rules", ruleRoutes);
router.use("/requests", requestRoutes);
router.use("/approvals", approvalRoutes);

export default router;
