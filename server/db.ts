import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { SurveySession, ChatMessage } from "./types.js";
import { getScoreForAnswer, EnterpriseScoreRow, calculateG7Score } from "./scoring.js";
import { getSolutionsForIndustry } from "./constants.js";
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

      // 3. Đồng bộ hóa câu trả lời (Upsert vào survey_answers) + tính answer_score
      for (const [qId, value] of Object.entries(session.answers)) {
        if (value === undefined || value === null) continue;
        
        let score = 0;
        if (qId === "7.1") {
          // Tính điểm G7 đặc thù ngành
          const industrySolutions = getSolutionsForIndustry(session.industry_id);
          score = calculateG7Score(value, industrySolutions);
        } else {
          score = getScoreForAnswer(qId, value);
        }

        const answerPayload: any = {
          survey_id: session.id,
          question_id: qId,
          answer_data: value,
          answer_score: (score !== undefined && score !== null) ? score : null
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

// ==========================================
// LẤY TẤT CẢ DOANH NGHIỆP ĐÃ HOÀN THÀNH ĐỂ TÍNH TOPSIS
// ==========================================
export async function getAllCompletedSurveyScores(): Promise<EnterpriseScoreRow[]> {
  if (!db) return [];

  try {
    // 1. Lấy tất cả surveys đã completed kèm industry_id
    const { data: surveys, error: surveyError } = await db
      .from("surveys")
      .select(`
        id,
        enterprise_id,
        enterprises (
          industry_id
        )
      `)
      .eq("status", "completed");

    if (surveyError || !surveys) {
      console.error("[SUPABASE] Lỗi lấy surveys completed:", surveyError?.message);
      return [];
    }

    const result: EnterpriseScoreRow[] = [];

    for (const survey of surveys) {
      // 2. Lấy câu trả lời + điểm cho mỗi survey
      const { data: answers, error: ansError } = await db
        .from("survey_answers")
        .select("question_id, answer_data, answer_score")
        .eq("survey_id", survey.id);

      if (ansError || !answers) continue;

      const scores: Record<string, number> = {};
      let selectedSolutions: string[] = [];

      for (const ans of answers) {
        if (ans.answer_score !== null && ans.answer_score !== undefined) {
          scores[ans.question_id] = ans.answer_score;
        }
        // Lấy danh sách giải pháp đã chọn cho G7
        if (ans.question_id === "7.1" && Array.isArray(ans.answer_data)) {
          selectedSolutions = ans.answer_data;
        }
      }

      // 3. Tính G7
      const ent = (survey as any).enterprises;
      const industryId = ent?.industry_id || 1;
      const industrySolutions = getSolutionsForIndustry(industryId);
      const g7 = calculateG7Score(selectedSolutions, industrySolutions);

      result.push({
        survey_id: survey.id,
        scores,
        g7
      });
    }

    return result;
  } catch (err) {
    console.error("[SUPABASE] Lỗi lấy dữ liệu tổng hợp:", err);
    return [];
  }
}

// ==========================================
// LƯU ĐIỂM TOPSIS VÀO BẢNG SURVEYS
// ==========================================
export async function saveTopsisScore(
  surveyId: string,
  rawScore: number,
  topsisScore: number,
  dxLevel: number
): Promise<void> {
  if (!db) return;

  try {
    const { error } = await db
      .from("surveys")
      .update({
        raw_score: rawScore,
        topsis_score: topsisScore,
        dx_level: dxLevel,
        status: "completed",
        completed_at: new Date().toISOString()
      })
      .eq("id", surveyId);

    if (error) {
      console.error(`[SUPABASE] Lỗi lưu TOPSIS score cho survey ${surveyId}:`, error.message);
    } else {
      console.log(`[TOPSIS] Đã lưu điểm cho survey ${surveyId}: raw_score=${rawScore}, topsis_score=${topsisScore}, dx_level=${dxLevel}`);
    }
  } catch (err) {
    console.error(`[SUPABASE] Lỗi lưu TOPSIS:`, err);
  }
}

// ==========================================
// LƯU BÁO CÁO PHÂN TÍCH ADVISOR (Upsert)
// ==========================================
export async function saveAdvisorReport(
  surveyId: string,
  reportContent: string,
  dxLevel?: string,
  topsisScore?: number
): Promise<void> {
  if (!db) {
    console.warn("[ADVISOR REPORT] Không có Supabase, bỏ qua lưu báo cáo.");
    return;
  }

  try {
    const payload: any = {
      survey_id: surveyId,
      report_content: reportContent,
    };
    if (dxLevel) payload.dx_level_at_generation = dxLevel;
    if (topsisScore !== undefined) payload.topsis_score_at_generation = topsisScore;

    const { error } = await db
      .from("advisor_reports")
      .upsert(payload, { onConflict: "survey_id" });

    if (error) {
      console.error(`[ADVISOR REPORT] Lỗi lưu báo cáo cho survey ${surveyId}:`, error.message);
    } else {
      console.log(`[ADVISOR REPORT] Đã lưu báo cáo phân tích cho survey ${surveyId} (${reportContent.length} ký tự).`);
    }
  } catch (err) {
    console.error(`[ADVISOR REPORT] Lỗi lưu báo cáo:`, err);
  }
}

// ==========================================
// LẤY BÁO CÁO PHÂN TÍCH ADVISOR
// ==========================================
export async function getAdvisorReport(
  surveyId: string
): Promise<{ report_content: string; dx_level_at_generation?: string; topsis_score_at_generation?: number } | null> {
  if (!db) return null;

  try {
    const { data, error } = await db
      .from("advisor_reports")
      .select("report_content, dx_level_at_generation, topsis_score_at_generation")
      .eq("survey_id", surveyId)
      .maybeSingle();

    if (error) {
      console.error(`[ADVISOR REPORT] Lỗi đọc báo cáo cho survey ${surveyId}:`, error.message);
      return null;
    }

    return data || null;
  } catch (err) {
    console.error(`[ADVISOR REPORT] Lỗi đọc báo cáo:`, err);
    return null;
  }
}

