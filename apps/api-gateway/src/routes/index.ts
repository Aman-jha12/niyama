import { Router } from "express";
import userRoutes from "./user.routes";
import ruleRoutes from "./rule.routes";
import requestRoutes from "./request.routes";



const router = Router();

router.use("/users", userRoutes);
router.use("/rules", ruleRoutes);
router.use("/requests", requestRoutes);

export default router;
