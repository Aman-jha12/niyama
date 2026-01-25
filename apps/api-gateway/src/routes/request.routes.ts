import { Router } from "express";
import { createRequest, getRequestById } from "../controllers/request.controller";

const router = Router();

router.post("/", createRequest);
router.get("/:id", getRequestById);

export default router;
