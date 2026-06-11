import { GoogleGenAI } from "@google/genai";

import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
export let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("[GEMINI] Thiếu biến môi trường GEMINI_API_KEY. Hệ thống chạy ở chế độ demo.");
}
