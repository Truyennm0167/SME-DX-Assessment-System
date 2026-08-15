import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { SurveySession } from "../types/index.js";
import { ENV } from "./env.js";

export const SESSIONS: Record<string, SurveySession> = {};

export let db: SupabaseClient | null = null;

if (ENV.SUPABASE_URL && ENV.SUPABASE_ANON_KEY) {
  try {
    db = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
    console.log("[SUPABASE] Đã kết nối ứng dụng Supabase với URL:", ENV.SUPABASE_URL);
  } catch (error) {
    console.error("[SUPABASE] Lỗi kết nối Supabase client:", error);
  }
} else {
  console.warn("[SUPABASE] Thiếu biến môi trường SUPABASE_URL hoặc SUPABASE_ANON_KEY. Sử dụng lưu giữ tạm thời In-memory.");
}
