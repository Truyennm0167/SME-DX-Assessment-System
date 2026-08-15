import { db, SESSIONS } from "../config/index.js";
import { EnterpriseScoreRow } from "../types/index.js";
import { calculateG7Score } from "../services/scoring.service.js";
import { getSolutionsForIndustry } from "../constants/index.js";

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
// LẤY DANH SÁCH SURVEYS ĐÃ HOÀN THÀNH (Cho trang debug / quản lý)
// ==========================================
export async function getCompletedSurveysList(): Promise<any[]> {
  if (!db) {
    return Object.values(SESSIONS)
      .filter(s => s.status === "completed")
      .map(s => ({
        id: s.id,
        tax_id: s.tax_id,
        enterprise_name: s.enterprise_name,
        topsis_score: 50,
        dx_level: 1,
        created_at: new Date()
      }));
  }

  const { data, error } = await db
    .from("surveys")
    .select(`
      id,
      topsis_score,
      dx_level,
      created_at,
      enterprises (
        tax_id,
        name
      )
    `)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((item: any) => ({
    id: item.id,
    tax_id: item.enterprises?.tax_id || "",
    enterprise_name: item.enterprises?.name || "",
    topsis_score: item.topsis_score,
    dx_level: item.dx_level,
    created_at: item.created_at
  }));
}
