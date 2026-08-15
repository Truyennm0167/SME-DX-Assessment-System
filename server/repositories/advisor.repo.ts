import { db } from "../config/index.js";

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
