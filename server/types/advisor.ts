export interface AdvisorReport {
  id?: string;
  survey_id: string;
  report_content: string;
  dx_level_at_generation?: string;
  topsis_score_at_generation?: number;
  created_at?: string;
}
