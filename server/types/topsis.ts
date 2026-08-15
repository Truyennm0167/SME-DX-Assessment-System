export interface TopsisResult {
  closeness_score: number;   // Điểm thô TOPSIS (0-1)
  final_score_100: number;   // Quy đổi sang thang 100
  g2_score?: number;         // Điểm G2 quy đổi thang 100
  g3_score?: number;         // Điểm G3 quy đổi thang 100
  dx_level: string;          // Cấp độ chuyển đổi số
  level_description: string; // Mô tả chi tiết cấp độ
  rank_name: string;         // Tên xếp hạng (Khởi động, Xuất phát, Tăng tốc, Tối ưu, Tinh anh)
}

export interface EnterpriseScoreRow {
  survey_id: string;
  scores: Record<string, number>; // question_id -> answer_score
  g7: number; // Đã tính sẵn từ G7
}

export interface RankInfo {
  rank_name: string;
  level: string;
  description: string;
}
