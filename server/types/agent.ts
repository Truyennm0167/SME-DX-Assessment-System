import { SurveySession } from "./survey.js";

export interface AgentState {
  session: SurveySession;
  message: string;
  reply: string;
  extracted_slots: Array<{ question_id: string; value: any }>;
  detected_industry_id: number | null;
  solutions_detected: string[];
  cross_validation_question: string | null;
}

export interface ConflictItem {
  type: "infrastructure" | "strategy" | "dependency";
  severity: "hard" | "soft";
  title: string;
  description: string;
  affected_questions: string[];
}

export interface RetrievedDoc {
  page_content: string;
  metadata: {
    doc_title: string;
    hierarchy_path: string;
  };
}
