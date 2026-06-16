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
  sender: "user" | "agent";
  text: string;
}

export interface SurveySession {
  id: string;
  industry_id: number;
  tax_code: string;
  company_name: string;
  address?: string;
  main_field?: string;
  survey_status: "IN_PROGRESS" | "COMPLETED";
  current_group: number;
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
  closeness_score: number;
  dx_level: string;
  level_description: string;
}
