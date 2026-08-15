import { Router } from "express";
import { getIndustries, getSolutions } from "../controllers/industry.controller.js";

const router = Router();

// Lấy danh sách 25 ngành nghề
router.get("/industries", getIndustries);

// Lấy danh sách giải pháp theo ngành
router.get("/solutions/:industryId", getSolutions);

export default router;
