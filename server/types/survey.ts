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
  current_group: number; // in-memory placeholder
  answers: Record<string, any>;
  chatHistory: ChatMessage[];
}
