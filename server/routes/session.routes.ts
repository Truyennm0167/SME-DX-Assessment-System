import { Router } from "express";
import {
  startSession,
  getSessionById,
  updateResponse,
  checkConflicts,
  completeSurvey,
  getCompletedSessions,
} from "../controllers/session.controller.js";
import { validateUuidParam } from "../middlewares/validate-uuid.js";

const router = Router();

// 1. Khởi tạo phiên khảo sát mới
router.post("/session/start", startSession);

// 2. Lấy danh sách phiên đã hoàn thành
router.get("/completed-sessions", getCompletedSessions);

// 3. Lấy thông tin phiên khảo sát
router.get("/session/:id", validateUuidParam("id"), getSessionById);

// 4. Cập nhật câu trả lời live form
router.post("/session/:id/response", validateUuidParam("id"), updateResponse);

// 5. Kiểm tra mâu thuẫn trước khi nộp
router.post("/session/:id/check-conflicts", validateUuidParam("id"), checkConflicts);

// 6. Hoàn thành khảo sát & tính điểm TOPSIS
router.post("/session/:id/complete", validateUuidParam("id"), completeSurvey);

export default router;
