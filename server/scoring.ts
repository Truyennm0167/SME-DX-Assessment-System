import { Solution, TopsisResult, SurveySession } from "./types.js";
import { getSolutionsForIndustry, GROUP_QUESTIONS } from "./constants.js";

// ==========================================
// BẢNG QUY ĐỔI ĐIỂM MỚI (Theo tài liệu Bảng quy đổi điểm.md)
// ==========================================

// Bảng quy đổi cho câu hỏi single-select
const SINGLE_SELECT_SCORES: Record<string, Record<string, number>> = {
  "2.2": { "Không có": 0, "Thấp": 1.0, "Trung bình": 2.0, "Cao": 3.0, "Hoàn toàn tự động hóa": 4.0 },
  "2.3": { "Không": 0, "Có, thủ công (Excel, bảng thống kê)": 1.0, "Có, hệ thống báo cáo, dashboard": 2.0, "Có, sử dụng phân tích nâng cao (AI, ML)": 3.0 },
  "2.6": { "Không có": 0, "Thấp": 1.0, "Trung bình": 2.0, "Cao": 3.0, "Hoàn toàn số hóa": 4.0 },
  "3.1": { "Không biết": 0, "Biết sơ sơ": 1.0, "Hiểu khái niệm cơ bản": 2.0, "Hiểu khá rõ": 3.0, "Hiểu rõ và chủ động áp dụng": 4.0 },
  "3.2": { "Chưa có": 0, "Đang cân nhắc": 1.0, "Đã lên kế hoạch sơ bộ": 2.0, "Đang triển khai": 3.0, "Có chiến lược rõ ràng": 4.0 },
  "3.3": { "Không có ai": 0, "Chủ doanh nghiệp tự làm": 1.0, "Có bộ phận IT phụ trách": 2.0, "Có đội ngũ chuyên trách": 3.0 },
  "3.4": { "Không có": 0, "Có nhưng không rõ ràng": 1.0, "Có ngân sách riêng theo từng quý/năm": 2.0, "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư": 3.0 }
};

// Bảng quy đổi cho câu hỏi multi-select (cộng dồn)
const MULTI_SELECT_SCORES: Record<string, Record<string, number>> = {
  "2.1": {
    "Không sử dụng cloud": 0,
    "VNPT": 1.0, "Viettel": 1.0, "FPT": 1.0,
    "Google": 1.0, "Microsoft": 1.0, "Amazon": 1.0, "Khác": 1.0
  },
  "2.4": {
    "Không có": 0,
    "Chỉ dùng phần mềm diệt virus cơ bản": 1.0,
    "Có backup dữ liệu định kỳ": 2.0,
    "Có chính sách bảo mật và phân quyền": 3.0,
    "Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)": 4.0
  },
  "2.5": {
    "Không sử dụng": 0.0,
    "Email": 1.0,
    "Mạng xã hội (Facebook, Instagram...)": 2.0,
    "Ứng dụng di động riêng": 3.0,
    "Tích hợp chatbot hoặc chăm sóc tự động": 4.0,
    "Website hỗ trợ đặt hàng/CSKH": 5.0
  }
};

// ==========================================
// HÀM TÍNH ĐIỂM CÂU TRẢ LỜI (Theo bảng quy đổi mới)
// ==========================================
export function getScoreForAnswer(qId: string, value: any): number {
  if (value === undefined || value === null) return 0;

  // Xử lý câu multi-select: cộng dồn điểm
  if (MULTI_SELECT_SCORES[qId]) {
    const scoreMap = MULTI_SELECT_SCORES[qId];
    if (Array.isArray(value)) {
      // Nếu chọn "Không có" / "Không sử dụng cloud" → score = 0
      if (value.length === 1 && scoreMap[value[0]] === 0) return 0;

      let total = 0;
      for (const item of value) {
        total += scoreMap[item] || 0;
      }
      return total;
    }
    // Trường hợp single string (fallback)
    return scoreMap[value] || 0;
  }

  // Xử lý câu single-select
  if (SINGLE_SELECT_SCORES[qId]) {
    const scoreMap = SINGLE_SELECT_SCORES[qId];
    const val = Array.isArray(value) ? value[0] : value;
    return scoreMap[val] || 0;
  }

  return 0;
}

// ==========================================
// THUẬT TOÁN TOPSIS (Port từ topsis.py)
// ==========================================

/**
 * Tính điểm TOPSIS cho ma trận dữ liệu.
 * @param matrix Ma trận số (rows = doanh nghiệp, cols = tiêu chí)
 * @param weights Trọng số tương ứng (tổng = 1.0)
 * @param impacts Dấu tác động: '+' = lợi ích, '-' = chi phí
 * @returns Mảng điểm closeness cho từng doanh nghiệp
 */
export function calculateTopsis(
  matrix: number[][],
  weights: number[],
  impacts: string[]
): number[] {
  const numRows = matrix.length;
  const numCols = matrix[0]?.length || 0;

  if (numRows === 0 || numCols === 0) return [];

  // Bước 1: Chuẩn hóa vector (Vector Normalization)
  const normMatrix: number[][] = [];
  const colNorms: number[] = new Array(numCols).fill(0);

  for (let j = 0; j < numCols; j++) {
    let sumSq = 0;
    for (let i = 0; i < numRows; i++) {
      sumSq += matrix[i][j] * matrix[i][j];
    }
    colNorms[j] = Math.sqrt(sumSq) + 1e-9; // epsilon tránh chia cho 0
  }

  for (let i = 0; i < numRows; i++) {
    normMatrix[i] = [];
    for (let j = 0; j < numCols; j++) {
      normMatrix[i][j] = matrix[i][j] / colNorms[j];
    }
  }

  // Bước 2: Nhân trọng số
  const weightedMatrix: number[][] = [];
  for (let i = 0; i < numRows; i++) {
    weightedMatrix[i] = [];
    for (let j = 0; j < numCols; j++) {
      weightedMatrix[i][j] = normMatrix[i][j] * weights[j];
    }
  }

  // Bước 3: Xác định PIS (Phương án lý tưởng tốt nhất) và NIS (Phương án tệ nhất)
  const idealBest: number[] = new Array(numCols).fill(0);
  const idealWorst: number[] = new Array(numCols).fill(0);

  for (let j = 0; j < numCols; j++) {
    const colValues = weightedMatrix.map(row => row[j]);
    if (impacts[j] === '+') {
      idealBest[j] = Math.max(...colValues);
      idealWorst[j] = Math.min(...colValues);
    } else {
      idealBest[j] = Math.min(...colValues);
      idealWorst[j] = Math.max(...colValues);
    }
  }

  // Bước 4: Tính khoảng cách Euclidean
  const scores: number[] = [];
  for (let i = 0; i < numRows; i++) {
    let distBestSq = 0;
    let distWorstSq = 0;
    for (let j = 0; j < numCols; j++) {
      distBestSq += Math.pow(weightedMatrix[i][j] - idealBest[j], 2);
      distWorstSq += Math.pow(weightedMatrix[i][j] - idealWorst[j], 2);
    }
    const sBest = Math.sqrt(distBestSq);
    const sWorst = Math.sqrt(distWorstSq);

    // Bước 5: Hệ số tương đối (Closeness Coefficient)
    const closeness = sWorst / (sBest + sWorst + 1e-9);
    scores.push(closeness);
  }

  return scores;
}

// ==========================================
// TÍNH ĐIỂM G7 (Giữ nguyên logic cũ)
// ==========================================
export function calculateG7Score(selectedSolutions: string[], solutions: Solution[]): number {
  if (solutions.length === 0) return 0;
  if (selectedSolutions.length === 0) return 0;

  let max_score = 0;

  for (const sol of solutions) {
    if (!sol.depends_on_code) {
      max_score += 1.0;
    } else {
      max_score += 0.5;
    }
  }

  let score = 0;
  for (const sol of solutions) {
    if (selectedSolutions.includes(sol.code)) {
      if (!sol.depends_on_code) {
        // Độc lập: + 1 điểm
        score += 1.0;
      } else {
        score += 0.5;
        // // Có phụ thuộc: kiểm tra xem giải pháp nền tảng đã được trang bị chưa
        // if (selectedSolutions.includes(sol.depends_on_code)) {
        //   score += 1.0; // Hợp lệ
        // } else {
        //   score += 0.5; // Phạt do thiếu dependency nền tảng
        // }
      }
    }
  }

  return Math.min(1.0, score / max_score);
}

// ==========================================
// PHÂN CẤP DOANH NGHIỆP (Phụ lục I - C.4.2)
// ==========================================
export function assignRank(score100: number): { level: string; description: string; rank_name: string } {
  if (score100 > 90) {
    return {
      rank_name: "Tinh anh",
      level: "Cấp 5: Tinh anh",
      description: "Mô hình quản trị số hóa hoàn diện, kết nối chuỗi cung ứng đồng bộ thời gian thực, có khả năng linh hoạt thích ứng cao và tự động sáng tạo đột phá không ngừng."
    };
  } else if (score100 > 70) {
    return {
      rank_name: "Tối ưu",
      level: "Cấp 4: Tối ưu",
      description: "Doanh nghiệp liên tục tối ưu hóa quy trình tác nghiệp nhờ dữ liệu tập trung, chuyển dịch tinh gọn mô hình kinh doanh và ra quyết định dữ liệu điều hành chuẩn xác."
    };
  } else if (score100 > 30) {
    return {
      rank_name: "Tăng tốc",
      level: "Cấp 3: Tăng tốc",
      description: "Các giải pháp số liên kết chặt chẽ thành hệ thống hoàn chỉnh ở các phòng ban cốt lõi, quy trình hoạt động được tự động hóa phần lớn, rút ngắn thời gian phản hồi."
    };
  } else if (score100 > 10) {
    return {
      rank_name: "Xuất phát",
      level: "Cấp 2: Xuất phát",
      description: "Doanh nghiệp bắt đầu ứng dụng các giải pháp số đơn lẻ để số hóa dữ liệu tác nghiệp cơ bản và thay thế từng phần các quy trình thủ công lạc hậu."
    };
  } else {
    return {
      rank_name: "Khởi động",
      level: "Cấp 1: Khởi động",
      description: "Doanh nghiệp chưa có sự áp dụng công nghệ số rõ nét ở các mảng vận hành chủ chốt, nhận thức về lợi ích của sự dịch chuyển mô hình còn khá sơ lược."
    };
  }
}

// ==========================================
// ĐÁNH GIÁ CHUYỂN ĐỔI SỐ TOÀN BỘ DOANH NGHIỆP (3 bước TOPSIS)
// ==========================================

export interface EnterpriseScoreRow {
  survey_id: string;
  scores: Record<string, number>; // question_id -> answer_score
  g7: number; // Đã tính sẵn từ G7
}

/**
 * Tính điểm TOPSIS chung cuộc cho tất cả doanh nghiệp đã hoàn thành khảo sát.
 * Trả về map: survey_id -> TopsisResult
 */
export function evaluateAllEnterprises(enterprises: EnterpriseScoreRow[]): Map<string, TopsisResult> {
  const results = new Map<string, TopsisResult>();

  if (enterprises.length === 0) return results;

  // ---- Cấu hình G2 ----
  const g2Cols = ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"];
  const g2MaxScores = [7.0, 4.0, 3.0, 10.0, 15.0, 4.0];

  // Trọng số chiến lược G2 (tổng = 1.0)
  const g2Weights = [0.15, 0.15, 0.25, 0.25, 0.10, 0.10];
  const g2Impacts = ['+', '+', '+', '+', '+', '+'];

  // ---- Cấu hình G3 ----
  const g3Cols = ["3.1", "3.2", "3.3", "3.4"];
  const g3MaxScores = [4.0, 4.0, 3.0, 3.0];
  const g3Weights = g3MaxScores.map(s => s / g3MaxScores.reduce((a, b) => a + b, 0));
  const g3Impacts = ['+', '+', '+', '+'];

  // ---- Cấu hình Final ----
  const finalWeights = [1 / 3, 1 / 3, 1 / 3];
  const finalImpacts = ['+', '+', '+'];

  // ---- Bước 1: Xây dựng ma trận G2 đã chuẩn hóa về [0,1] ----
  const g2Matrix: number[][] = [];
  for (const ent of enterprises) {
    const row: number[] = [];
    for (let i = 0; i < g2Cols.length; i++) {
      const rawScore = ent.scores[g2Cols[i]] || 0;
      // Chuẩn hóa về [0, 1] bằng cách chia cho điểm tối đa
      row.push(rawScore / g2MaxScores[i]);
    }
    g2Matrix.push(row);
  }

  const g2Scores = calculateTopsis(g2Matrix, g2Weights, g2Impacts);

  // ---- Bước 2: Xây dựng ma trận G3 ----
  const g3Matrix: number[][] = [];
  for (const ent of enterprises) {
    const row: number[] = [];
    for (let i = 0; i < g3Cols.length; i++) {
      const rawScore = ent.scores[g3Cols[i]] || 0;
      row.push(rawScore);
    }
    g3Matrix.push(row);
  }

  const g3Scores = calculateTopsis(g3Matrix, g3Weights, g3Impacts);

  // ---- Bước 3: TOPSIS chung cuộc từ G2_Score, G3_Score, G7 ----
  const finalMatrix: number[][] = [];
  for (let i = 0; i < enterprises.length; i++) {
    finalMatrix.push([g2Scores[i], g3Scores[i], enterprises[i].g7]);
  }

  const finalRawScores = calculateTopsis(finalMatrix, finalWeights, finalImpacts);

  // ---- Xây dựng kết quả ----
  for (let i = 0; i < enterprises.length; i++) {
    const rawScore = finalRawScores[i];
    const score100 = Math.round(rawScore * 100 * 100) / 100; // 2 decimal places
    const rank = assignRank(score100);

    results.set(enterprises[i].survey_id, {
      closeness_score: rawScore,
      final_score_100: score100,
      dx_level: rank.level,
      level_description: rank.description,
      rank_name: rank.rank_name
    });
  }

  return results;
}

// ==========================================
// KIỂM TRA HOÀN THÀNH NHÓM CÂU HỎI (Giữ nguyên)
// ==========================================
export function isGroupCompleted(session: SurveySession, groupId: number): boolean {
  const qIds = GROUP_QUESTIONS[groupId];
  if (!qIds) return false;

  if (groupId === 7) {
    const s = session.answers["7.1"] || [];
    return Array.isArray(s) && s.length > 0;
  }

  return qIds.every(qId => {
    const val = session.answers[qId];
    if (val === undefined || val === null || val === "") return false;
    if (Array.isArray(val) && val.length === 0) return false;
    return true;
  });
}
