import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { SurveySession } from "./types.js";

import dotenv from "dotenv";
dotenv.config();

export const SESSIONS: Record<string, SurveySession> = {};

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

export let db: SupabaseClient | null = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  try {
    db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false }
    });
    console.log("[SUPABASE] Đã kết nối ứng dụng Supabase với URL:", SUPABASE_URL);
  } catch (error) {
    console.error("[SUPABASE] Lỗi kết nối Supabase client:", error);
  }
} else {
  console.warn("[SUPABASE] Thiếu biến môi trường SUPABASE_URL hoặc SUPABASE_ANON_KEY. Sử dụng lưu giữ tạm thời In-memory.");
}

export async function getSession(id: string): Promise<SurveySession | null> {
  if (db) {
    try {
      const { data, error } = await db
        .from("survey_sessions")
        .select("*")
        .eq("id", id)
        .maybeSingle();
        
      if (error) {
        console.warn("[SUPABASE] Đọc dữ liệu từ Supabase gặp sự cố, sử dụng dữ liệu in-memory tạm thời:", error.message);
      } else if (data) {
        const session: SurveySession = {
          id: data.id,
          industry_id: data.industry_id,
          tax_code: data.tax_code,
          company_name: data.company_name,
          survey_status: data.survey_status,
          current_group: data.current_group,
          answers: typeof data.answers === "string" ? JSON.parse(data.answers) : data.answers || {},
          chatHistory: typeof data.chat_history === "string" ? JSON.parse(data.chat_history) : data.chat_history || []
        };
        SESSIONS[id] = session; // Đồng bộ vào bộ nhớ đệm
        return session;
      }
    } catch (err) {
      console.error("[SUPABASE] Lỗi đọc session:", err);
    }
  }
  return SESSIONS[id] || null;
}

export async function saveSession(session: SurveySession): Promise<void> {
  SESSIONS[session.id] = session; // Fallback in-memory luôn cập nhật
  if (db) {
    try {
      const payload = {
        id: session.id,
        industry_id: session.industry_id,
        tax_code: session.tax_code,
        company_name: session.company_name,
        survey_status: session.survey_status,
        current_group: session.current_group,
        answers: session.answers,
        chat_history: session.chatHistory
      };
      
      const { error } = await db
        .from("survey_sessions")
        .upsert(payload, { onConflict: "id" });
        
      if (error) {
        console.error("[SUPABASE] Lỗi lưu/cập nhật session vào bảng 'survey_sessions':", error.message);
      }
    } catch (err) {
      console.error("[SUPABASE] Lỗi ghi session vào Supabase:", err);
    }
  }
}
