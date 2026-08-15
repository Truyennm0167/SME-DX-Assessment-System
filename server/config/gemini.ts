import { GoogleGenAI } from "@google/genai";
import { ENV } from "./env.js";

export let ai: GoogleGenAI | null = null;

if (ENV.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: ENV.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("[GEMINI] Thiếu biến môi trường GEMINI_API_KEY. Hệ thống chạy ở chế độ demo.");
}

/**
 * Danh sách model fallback theo thứ tự ưu tiên khi gặp mã lỗi 429 (Rate Limit / Quota Exceeded)
 * gemini-3.1-flash-lite > gemini-3-flash > gemini-2.5-flash > gemini-2.5-flash-lite > gemma-4-31b-it
 */
export const FALLBACK_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3-flash",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemma-4-31b-it",
] as const;

/**
 * Kiểm tra xem lỗi trả về từ LLM API có phải là lỗi 429 (Rate Limit / RESOURCE_EXHAUSTED / Quota) hoặc 503/transient
 */
export function isRateLimitOrTransientError(error: any): boolean {
  if (!error) return false;

  // Kiểm tra HTTP Status / Error Code
  if (
    error.status === 429 ||
    error.status === 503 ||
    error.status === 500 ||
    error.status === 502 ||
    error.status === 504 ||
    error.statusCode === 429 ||
    error.statusCode === 503
  ) {
    return true;
  }
  if (
    error.status === "RESOURCE_EXHAUSTED" ||
    error.code === "RESOURCE_EXHAUSTED" ||
    error.status === "UNAVAILABLE" ||
    error.code === "UNAVAILABLE"
  ) {
    return true;
  }
  if (
    error.response &&
    (error.response.status === 429 ||
      error.response.status === 503 ||
      error.response.statusCode === 429 ||
      error.response.statusCode === 503)
  ) {
    return true;
  }
  if (
    error.error &&
    (error.error.code === 429 ||
      error.error.code === 503 ||
      error.error.status === "RESOURCE_EXHAUSTED" ||
      error.error.status === "UNAVAILABLE")
  ) {
    return true;
  }

  // Kiểm tra thông điệp lỗi dạng chuỗi
  const msg = `${error.message || ""} ${typeof error === "string" ? error : ""}`.toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("503") ||
    msg.includes("resource_exhausted") ||
    msg.includes("quota exceeded") ||
    msg.includes("too many requests") ||
    msg.includes("rate limit") ||
    msg.includes("rate_limit") ||
    msg.includes("resource has been exhausted") ||
    msg.includes("high demand") ||
    msg.includes("unavailable") ||
    msg.includes("service unavailable")
  );
}

export type GenerateContentParameters = Parameters<GoogleGenAI["models"]["generateContent"]>[0];
export type GenerateContentResponse = ReturnType<GoogleGenAI["models"]["generateContent"]>;

/**
 * Wrapper gọi generateContent với cơ chế fallback tự động tuần tự qua các model khi gặp mã lỗi 429 hoặc 503 (High Demand)
 */
export async function generateContentWithFallback(
  params: GenerateContentParameters
): Promise<Awaited<GenerateContentResponse>> {
  if (!ai) {
    throw new Error("Gemini AI chưa được khởi tạo (thiếu GEMINI_API_KEY).");
  }

  // Xây dựng danh sách model cần thử: model được chỉ định -> các model trong FALLBACK_MODELS (loại bỏ trùng lặp)
  const modelsToTry: string[] = [
    params.model,
    ...FALLBACK_MODELS,
  ].filter((m, idx, arr): m is string => Boolean(m) && arr.indexOf(m) === idx);

  let lastError: any = null;

  for (let i = 0; i < modelsToTry.length; i++) {
    const currentModel = modelsToTry[i];
    const isFallbackModel = i > 0;

    try {
      // Xử lý tương thích nếu model là Gemma (gemma không hỗ trợ googleSearch tool)
      let adaptedConfig = params.config;
      if (currentModel.startsWith("gemma") && adaptedConfig?.tools) {
        const nonSearchTools = adaptedConfig.tools.filter((t: any) => !t.googleSearch);
        adaptedConfig = {
          ...adaptedConfig,
          tools: nonSearchTools.length > 0 ? nonSearchTools : undefined,
        };
      }

      const response = await ai.models.generateContent({
        ...params,
        model: currentModel,
        config: adaptedConfig,
      });

      if (isFallbackModel) {
        console.warn(
          `[LLM FALLBACK THÀNH CÔNG] Đã phục hồi và hoàn thành request bằng fallback model: "${currentModel}" (thay cho model ban đầu "${params.model}").`
        );
      }

      return response;
    } catch (error: any) {
      lastError = error;
      const isRetryable = isRateLimitOrTransientError(error);

      if (isRetryable) {
        const nextModel = modelsToTry[i + 1];
        if (nextModel) {
          console.warn(
            `[LLM FALLBACK] Model "${currentModel}" gặp sự cố (${error.status || error.message || "Tạm quá tải"}). Đang tự động chuyển sang model tiếp theo: "${nextModel}" (${i + 1}/${modelsToTry.length})...`
          );
          continue;
        } else {
          console.error(
            `[LLM FALLBACK] Model cuối cùng "${currentModel}" cũng gặp lỗi. Đã cạn kiệt toàn bộ danh sách fallback!`
          );
        }
      } else {
        // Nếu không phải lỗi rate limit / transient, nhưng đang trong chuỗi fallback và gặp lỗi không tương thích (ví dụ schema/tools trên model gemma), ta thử tiếp model khác nếu còn
        if (isFallbackModel && i < modelsToTry.length - 1) {
          console.warn(
            `[LLM FALLBACK LỖI KHÁC] Model fallback "${currentModel}" gặp lỗi [${error.message || error}]. Thử model kế tiếp "${modelsToTry[i + 1]}"...`
          );
          continue;
        }
        // Nếu là model chính bị lỗi khác, ném lỗi ra ngoài ngay
        throw error;
      }
    }
  }

  throw lastError || new Error(`[LLM FALLBACK THẤT BẠI] Toàn bộ chuỗi fallback [${modelsToTry.join(" > ")}] đều không thành công.`);
}

