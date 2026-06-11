import { Solution, TopsisResult, SurveySession } from "./types.js";
import { getSolutionsForIndustry, GROUP_QUESTIONS } from "./constants.js";

// THUẬT TOÁN ANCHORED TOPSIS (TYPESCRIPT IMPLEMENTATION)
export function calculateAnchoredTopsis(g3: number, g2: number, g7: number): TopsisResult {
  // G3: Nhận thức (0-4), G2: Thâm nhập (0-4), G7: Ngành hẹp (0-1)
  const weights = [0.3, 0.3, 0.4];
  const anchorNegative = [0.0, 0.0, 0.0];
  const anchorPositive = [4.0, 4.0, 1.0];
  const targetCompany = [g3, g2, g7];

  const M = [anchorNegative, anchorPositive, targetCompany];
  const numRows = 3;
  const numCols = 3;

  // 1. Chuẩn hóa vector: r_ij = x_ij / sqrt(sum(x_kj^2))
  const colNorm: number[] = [0, 0, 0];
  for (let j = 0; j < numCols; j++) {
    let sumSq = 0;
    for (let i = 0; i < numRows; i++) {
      sumSq += M[i][j] * M[i][j];
    }
    colNorm[j] = Math.sqrt(sumSq) || 1.0;
  }

  const R: number[][] = [];
  for (let i = 0; i < numRows; i++) {
    R[i] = [];
    for (let j = 0; j < numCols; j++) {
      R[i][j] = M[i][j] / colNorm[j];
    }
  }

  // 2. Nhân trọng số: v_ij = w_j * r_ij
  const V: number[][] = [];
  for (let i = 0; i < numRows; i++) {
    V[i] = [];
    for (let j = 0; j < numCols; j++) {
      V[i][j] = R[i][j] * weights[j];
    }
  }

  // Do ghim cứng mốc neo cực đại ở Row 1 và cực tiểu ở Row 0
  const idealPositive = V[1];
  const idealNegative = V[0];
  const targetVector = V[2];

  // 3. Tính khoảng cách Euclide
  let distPosSq = 0;
  let distNegSq = 0;
  for (let j = 0; j < numCols; j++) {
    distPosSq += Math.pow(targetVector[j] - idealPositive[j], 2);
    distNegSq += Math.pow(targetVector[j] - idealNegative[j], 2);
  }

  const D_plus = Math.sqrt(distPosSq);
  const D_minus = Math.sqrt(distNegSq);

  // 4. Tính trị số tương đồng tương đối Ci
  const totalDist = D_plus + D_minus;
  const c_score = totalDist > 0 ? (D_minus / totalDist) : 0.0;
  const normalized_score = Math.round(c_score * 100 * 100) / 100; // quy đổi về thang 100

  // 5. Ánh xạ 5 cấp độ theo quy chuẩn Phụ lục I
  let level = "Cấp 1: Khởi động";
  let desc = "Doanh nghiệp chưa có sự áp dụng công nghệ số rõ nét ở các mảng vận hành chủ chốt, nhận thức về lợi ích của sự dịch chuyển mô hình còn khá sơ lược.";

  if (normalized_score >= 90.0) {
    level = "Cấp 5: Tinh anh";
    desc = "Mô hình quản trị số hóa hoàn diện, kết nối chuỗi cung ứng đồng bộ thời gian thực, có khả năng linh hoạt thích ứng cao và tự động sáng tạo đột phá không ngừng.";
  } else if (normalized_score >= 70.0) {
    level = "Cấp 4: Tối ưu";
    desc = "Doanh nghiệp liên tục tối ưu hóa quy trình tác nghiệp nhờ dữ liệu tập trung, chuyển dịch tinh gọn mô hình kinh doanh và ra quyết định dữ liệu điều hành chuẩn xác.";
  } else if (normalized_score >= 30.0) {
    level = "Cấp 3: Tăng tốc";
    desc = "Các giải pháp số liên kết chặt chẽ thành hệ thống hoàn chỉnh ở các phòng ban cốt lõi, quy trình hoạt động được tự động hóa phần lớn, rút ngắn thời gian phản hồi.";
  } else if (normalized_score >= 10.0) {
    level = "Cấp 2: Xuất phát";
    desc = "Doanh nghiệp bắt đầu ứng dụng các giải pháp số đơn lẻ để số hóa dữ liệu tác nghiệp cơ bản và thay thế từng phần các quy trình thủ công lạc hậu.";
  }

  return {
    closeness_score: normalized_score,
    dx_level: level,
    level_description: desc
  };
}

// Tính điểm tỷ lệ quan hệ phụ thuộc G7
export function calculateG7Score(selectedSolutions: string[], solutions: Solution[]): number {
  if (solutions.length === 0) return 0;
  if (selectedSolutions.length === 0) return 0;

  let score = 0;
  for (const sol of solutions) {
    if (selectedSolutions.includes(sol.code)) {
      if (!sol.depends_on_code) {
        // Độc lập: + 1 điểm
        score += 1.0;
      } else {
        // Có phụ thuộc: kiểm tra xem giải pháp nền tảng đã được trang bị chưa
        if (selectedSolutions.includes(sol.depends_on_code)) {
          score += 1.0; // Hợp lệ
        } else {
          score += 0.5; // Phạt do thiếu dependency nền tảng
        }
      }
    }
  }

  return Math.min(1.0, score / solutions.length);
}

// Bảng điểm mốc chuẩn hóa theo quy chuẩn Phụ lục I
export function getScoreForAnswer(qId: string, value: any): number {
  if (!value) return 1.0;

  // Điểm các mốc G3 (Chiến lược) & G2 (Thâm nhập) quy chuẩn thang 1 -> 4
  const map: Record<string, Record<string, number>> = {
    "1.1": { "Dưới 10 người": 1.0, "10–49 người": 2.0, "50–199 người": 3.0, "Từ 200 người trở lên": 4.0 },
    "1.2": { "Dưới 2 tỷ VNĐ": 1.0, "2-đưới 5 tỷ VNĐ": 2.0, "5-10 tỷ": 3.0, "Trên 10 tỷ": 4.0 },
    "2.2": { "Không có": 1.0, "Thấp": 2.0, "Trung bình": 3.0, "Cao": 4.0, "Hoàn toàn tự động hóa": 4.0 },
    "2.3": { "Không": 1.0, "Có, thủ công (Excel, bảng thống kê)": 2.0, "Có, hệ thống báo cáo, dashboard": 3.0, "Có, sử dụng phân tích nâng cao (AI, ML)": 4.0 },
    "2.6": { "Không có": 1.0, "Thấp": 2.0, "Trung bình": 3.0, "Cao": 4.0, "Hoàn toàn số hóa": 4.0 },
    "3.1": { "Không biết": 1.0, "Biết sơ sơ": 2.0, "Hiểu khái niệm cơ bản": 3.0, "Hiểu khá rõ": 4.0, "Hiểu rõ và chủ động áp dụng": 4.0 },
    "3.2": { "Chưa có": 1.0, "Đang cân nhắc": 2.0, "Đã lên kế hoạch sơ bộ": 3.0, "Đang triển khai": 4.0, "Có chiến lược rõ ràng": 4.0 },
    "3.3": { "Không có ai": 1.0, "Chủ doanh nghiệp tự làm": 2.0, "Có bộ phận IT phụ trách": 3.0, "Có đội ngũ chuyên trách": 4.0 },
    "3.4": { "Không có": 1.0, "Có nhưng không rõ ràng": 2.0, "Có ngân sách riêng theo từng quý/năm": 3.0, "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư": 4.0 }
  };

  if (map[qId] && map[qId][value]) {
    return map[qId][value];
  }
  return 1.0; // Dự phòng
}

// Hàm tính lũy kế G3, G2, G7
export function computeScoreAssessments(session: SurveySession) {
  // 1. Tính G3 (Nhận thức chiến lược): trung bình 4 câu Nhóm 3 (3.1, 3.2, 3.3, 3.4)
  const q3Keys = ["3.1", "3.2", "3.3", "3.4"];
  let sumG3 = 0;
  let countG3 = 0;

  for (const k of q3Keys) {
    const val = session.answers[k];
    if (val) {
      const score = getScoreForAnswer(k, val);
      sumG3 += score;
      countG3++;
    }
  }
  const g3 = countG3 > 0 ? (sumG3 / countG3) : 1.0;

  // 2. Tính G2 (Mức độ thâm nhập công nghệ): trung bình các câu Nhóm 2 (2.2, 2.3, 2.6)
  const q2Keys = ["2.2", "2.3", "2.6"];
  let sumG2 = 0;
  let countG2 = 0;
  for (const k of q2Keys) {
    const val = session.answers[k];
    if (val) {
      const score = getScoreForAnswer(k, val);
      sumG2 += score;
      countG2++;
    }
  }
  const g2 = countG2 > 0 ? (sumG2 / countG2) : 1.0;

  // 3. Tính G7 (Đặc thù ngành hẹp)
  const selectedSolutions = session.answers["7.1"] || [];
  const industrySolutions = getSolutionsForIndustry(session.industry_id);
  const g7 = calculateG7Score(selectedSolutions, industrySolutions);

  return { g3, g2, g7 };
}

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
