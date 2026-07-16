export interface Industry {
  id: number;
  name: string;
  description: string;
  sector?: string;
}

export interface Solution {
  code: string;
  name: string;
  group: "Quản lý vận hành" | "Quản trị điều hành" | "Marketing / Bán hàng / Phân tích";
  depends_on_code?: string;
  reason?: string;
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  metadata?: any;
  created_at?: string;
}

export interface SurveySession {
  id: string; // Bản chất là survey_id
  enterprise_id: string;
  industry_id: number;
  tax_id: string;
  enterprise_name: string;
  address?: string;
  main_field?: string;
  status: "in_progress" | "completed";
  current_group: number; // in-memory only
  answers: Record<string, any>;
  chatHistory: ChatMessage[];
}

export interface AgentState {
  session: SurveySession;
  message: string;
  reply: string;
  extracted_slots: Array<{ question_id: string; value: any }>;
  detected_industry_id: number | null;
  solutions_detected: string[];
  cross_validation_question: string | null;
}

export interface TopsisResult {
  closeness_score: number;   // Điểm thô TOPSIS (0-1)
  final_score_100: number;   // Quy đổi sang thang 100
  dx_level: string;          // Cấp độ chuyển đổi số
  level_description: string; // Mô tả chi tiết cấp độ
  rank_name: string;         // Tên xếp hạng (Khởi động, Xuất phát, Tăng tốc, Tối ưu, Tinh anh)
}

export interface AdvisorReport {
  id?: string;
  survey_id: string;
  report_content: string;
  dx_level_at_generation?: string;
  topsis_score_at_generation?: number;
  created_at?: string;
}

