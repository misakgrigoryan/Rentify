import { Router } from "express";
import { getSummary, markRequestsSeen } from "../controllers/notification.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
router.use(requireAuth);
router.get("/summary", getSummary);
router.post("/seen-requests", markRequestsSeen);

export default router;
