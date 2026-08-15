import { Router } from "express";
import { handleChat } from "../controllers/chat.controller.js";
import { validateUuidParam } from "../middlewares/validate-uuid.js";

const router = Router();

// Chatbot khảo sát & tư vấn chuyển đổi số
router.post("/session/:id/chat", validateUuidParam("id"), handleChat);

export default router;
