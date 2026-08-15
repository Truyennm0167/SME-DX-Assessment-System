import { Router } from "express";
import { getAdvisorReportHandler } from "../controllers/advisor.controller.js";
import { validateUuidParam } from "../middlewares/validate-uuid.js";

const router = Router();

// Lấy báo cáo phân tích Advisor
router.get("/session/:id/report", validateUuidParam("id"), getAdvisorReportHandler);

export default router;
