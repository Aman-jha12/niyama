import { Router } from "express";
import userRoutes from "./user.routes";
import ruleRoutes from "./rule.routes";


const router = Router();

router.use("/users", userRoutes);
router.use("/rules", ruleRoutes);


export default router;
