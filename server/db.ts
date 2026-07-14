import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { SurveySession, ChatMessage } from "./types.js";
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

export async function getSession(surveyId: string): Promise<SurveySession | null> {
  if (db) {
    try {
      // 1. Lấy thông tin cuộc khảo sát và doanh nghiệp đi kèm
      const { data: survey, error: surveyError } = await db
        .from("surveys")
        .select(`
          id,
          status,
          enterprise_id,
          enterprises (
            id,
            tax_id,
            name,
            address,
            industry_id
          )
        `)
        .eq("id", surveyId)
        .maybeSingle();

      if (surveyError) {
        console.warn("[SUPABASE] Lỗi đọc survey:", surveyError.message);
      } else if (survey) {
        const ent = (survey as any).enterprises;
        
        // 2. Lấy danh sách câu trả lời
        const { data: answersData, error: answersError } = await db
          .from("survey_answers")
          .select("question_id, answer_data")
          .eq("survey_id", surveyId);
          
        const answers: Record<string, any> = {};
        if (!answersError && answersData) {
          for (const ansRow of answersData) {
            answers[ansRow.question_id] = ansRow.answer_data;
          }
        }

        // 3. Lấy lịch sử tin nhắn chat
        const { data: chatData, error: chatError } = await db
          .from("chat_messages")
          .select("id, role, content, metadata, created_at")
          .eq("survey_id", surveyId)
          .order("created_at", { ascending: true });

        const chatHistory: ChatMessage[] = [];
        if (!chatError && chatData) {
          for (const msgRow of chatData) {
            chatHistory.push({
              id: msgRow.id,
              role: msgRow.role as any,
              content: msgRow.content,
              metadata: msgRow.metadata,
              created_at: msgRow.created_at
            });
          }
        }

        const session: SurveySession = {
          id: survey.id,
          enterprise_id: survey.enterprise_id,
          industry_id: ent?.industry_id || 1,
          tax_id: ent?.tax_id || "",
          enterprise_name: ent?.name || "",
          address: ent?.address || "",
          main_field: "", // Mượn hoặc tính toán từ industry_id
          status: survey.status as any || "in_progress",
          current_group: 1, // in-memory placeholder
          answers: answers,
          chatHistory: chatHistory
        };
        
        // Tự động suy đoán current_group dựa trên các câu trả lời hiện có
        let maxGroup = 1;
        for (const qId of Object.keys(answers)) {
          const g = Math.floor(parseFloat(qId));
          if (g >= 1 && g <= 7 && g > maxGroup) {
            maxGroup = g;
          }
        }
        session.current_group = maxGroup;

        SESSIONS[surveyId] = session;
        return session;
      }
    } catch (err) {
      console.error("[SUPABASE] Lỗi đọc session hoàn chỉnh:", err);
    }
  }
  return SESSIONS[surveyId] || null;
}

export async function saveSession(session: SurveySession): Promise<void> {
  SESSIONS[session.id] = session;
  if (db) {
    try {
      // 1. Lưu hoặc cập nhật doanh nghiệp (Upsert theo tax_id)
      const enterprisePayload = {
        tax_id: session.tax_id,
        name: session.enterprise_name,
        address: session.address || "",
        industry_id: session.industry_id
      };
      
      const { data: entData, error: entError } = await db
        .from("enterprises")
        .upsert(enterprisePayload, { onConflict: "tax_id" })
        .select("id")
        .single();
        
      if (entError) {
        throw new Error(`Lỗi lưu enterprise: ${entError.message}`);
      }
      
      const entId = entData.id;
      session.enterprise_id = entId;

      // 2. Lưu hoặc cập nhật khảo sát (Upsert theo id của khảo sát)
      const surveyPayload = {
        id: session.id,
        enterprise_id: entId,
        status: session.status
      };
      
      const { error: surveyError } = await db
        .from("surveys")
        .upsert(surveyPayload, { onConflict: "id" });
        
      if (surveyError) {
        throw new Error(`Lỗi lưu survey: ${surveyError.message}`);
      }

      // 3. Đồng bộ hóa câu trả lời (Upsert vào survey_answers)
      for (const [qId, value] of Object.entries(session.answers)) {
        if (value === undefined || value === null) continue;
        const answerPayload = {
          survey_id: session.id,
          question_id: qId,
          answer_data: value
        };
        const { error: ansError } = await db
          .from("survey_answers")
          .upsert(answerPayload, { onConflict: "survey_id,question_id" });
        if (ansError) {
          console.error(`[SUPABASE] Lỗi ghi câu trả lời ${qId}:`, ansError.message);
          throw new Error(`Lỗi ghi câu trả lời ${qId}: ${ansError.message}`);
        }
      }

      // 4. Đồng bộ hóa lịch sử chat (Chỉ thêm các tin nhắn chưa có id)
      for (const msg of session.chatHistory) {
        if (!msg.id) {
          const chatPayload = {
            survey_id: session.id,
            role: msg.role,
            content: msg.content,
            metadata: msg.metadata || {}
          };
          const { data: newMsg, error: chatError } = await db
            .from("chat_messages")
            .insert(chatPayload)
            .select("id")
            .single();
            
          if (chatError) {
            console.error(`[SUPABASE] Lỗi ghi tin nhắn chat:`, chatError.message);
            throw new Error(`Lỗi ghi tin nhắn chat: ${chatError.message}`);
          }
          if (newMsg) {
            msg.id = newMsg.id;
          }
        }
      }
    } catch (err: any) {
      console.error("[SUPABASE] Lỗi ghi dữ liệu normalized:", err.message);
    }
  }
}
