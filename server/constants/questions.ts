// ==========================================
// NHÓM CÂU HỎI THEO NHÓM CHỨC NĂNG
// ==========================================
export const GROUP_QUESTIONS: Record<number, string[]> = {
  1: ["1.1", "1.2"],
  2: ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"],
  3: ["3.1", "3.2", "3.3", "3.4"],
  4: ["4.1", "4.2", "4.3"],
  5: ["5.1", "5.2", "5.3"],
  7: ["7.1"]
};

// ==========================================
// BẢNG NHÃN CÂU HỎI (Cho LLM Context)
// ==========================================
export const QUESTION_LABEL_MAP: Record<string, string> = {
  // Nhóm 1 — Thông tin doanh nghiệp
  "1.1": "Câu 1.1 — Tên doanh nghiệp",
  "1.2": "Câu 1.2 — Ngành nghề / Lĩnh vực hoạt động",
  "1.3": "Câu 1.3 — Quy mô nhân sự",
  "1.4": "Câu 1.4 — Doanh thu hàng năm",
  "1.5": "Câu 1.5 — Năm thành lập / Số năm hoạt động",

  // Nhóm 2 — Hạ tầng & Công nghệ hiện có
  "2.1": "Câu 2.1 — Nhà cung cấp hạ tầng Cloud / Hosting đang sử dụng",
  "2.2": "Câu 2.2 — Mức độ tự động hóa quy trình kinh doanh",
  "2.3": "Câu 2.3 — Công cụ phân tích dữ liệu / Báo cáo đang dùng",
  "2.4": "Câu 2.4 — Biện pháp an toàn thông tin / Bảo mật đang áp dụng",
  "2.5": "Câu 2.5 — Kênh giao tiếp với khách hàng hiện tại",
  "2.6": "Câu 2.6 — Phần mềm quản lý nội bộ đang sử dụng (ERP, CRM, HRM...)",

  // Nhóm 3 — Chiến lược & Nhận thức CĐS
  "3.1": "Câu 3.1 — Nhận thức của lãnh đạo về chuyển đổi số",
  "3.2": "Câu 3.2 — Kế hoạch / Chiến lược chuyển đổi số của doanh nghiệp",
  "3.3": "Câu 3.3 — Người / Bộ phận phụ trách chuyển đổi số",
  "3.4": "Câu 3.4 — Ngân sách dành riêng cho chuyển đổi số",
  "3.5": "Câu 3.5 — Mức độ ưu tiên CĐS so với các mục tiêu kinh doanh khác",

  // Nhóm 4 — Rào cản & Động lực
  "4.1": "Câu 4.1 — Rào cản / Khó khăn lớn nhất khi triển khai CĐS",
  "4.2": "Câu 4.2 — Lý do / Động lực thúc đẩy CĐS",
  "4.3": "Câu 4.3 — Kế hoạch đầu tư vào công nghệ số trong 12 tháng tới",

  // Nhóm 5 — Năng lực nội bộ
  "5.1": "Câu 5.1 — Trình độ số hóa của đội ngũ nhân sự",
  "5.2": "Câu 5.2 — Mức độ sẵn sàng chuyển đổi số tự đánh giá",
  "5.3": "Câu 5.3 — Hoạt động đào tạo kỹ năng số cho nhân viên",

  // Nhóm 6 — Kết quả & Tác động
  "6.1": "Câu 6.1 — Kết quả / Tác động CĐS đã đạt được (nếu có)",
  "6.2": "Câu 6.2 — Chỉ số đo lường hiệu quả CĐS đang theo dõi",
  "6.3": "Câu 6.3 — Mức độ hài lòng với tiến trình CĐS hiện tại",

  // Nhóm 7 — Giải pháp (7.1 được xử lý riêng)
  "7.2": "Câu 7.2 — Giải pháp CĐS ưu tiên triển khai trong 12 tháng tới",
};

// ==========================================
// BẢNG QUY ĐỔI ĐIỂM (Theo Quyết định 1567 / Bảng quy đổi điểm)
// ==========================================

// Bảng quy đổi cho câu hỏi single-select
export const SINGLE_SELECT_SCORES: Record<string, Record<string, number>> = {
  "2.2": { "Không có": 0, "Thấp": 1.0, "Trung bình": 2.0, "Cao": 3.0, "Hoàn toàn tự động hóa": 4.0 },
  "2.3": { "Không": 0, "Có, thủ công (Excel, bảng thống kê)": 1.0, "Có, hệ thống báo cáo, dashboard": 2.0, "Có, sử dụng phân tích nâng cao (AI, ML)": 3.0 },
  "2.6": { "Không có": 0, "Thấp": 1.0, "Trung bình": 2.0, "Cao": 3.0, "Hoàn toàn số hóa": 4.0 },
  "3.1": { "Không biết": 0, "Biết sơ sơ": 1.0, "Hiểu khái niệm cơ bản": 2.0, "Hiểu khá rõ": 3.0, "Hiểu rõ và chủ động áp dụng": 4.0 },
  "3.2": { "Chưa có": 0, "Đang cân nhắc": 1.0, "Đã lên kế hoạch sơ bộ": 2.0, "Đang triển khai": 3.0, "Có chiến lược rõ ràng": 4.0 },
  "3.3": { "Không có ai": 0, "Chủ doanh nghiệp tự làm": 1.0, "Có bộ phận IT phụ trách": 2.0, "Có đội ngũ chuyên trách": 3.0 },
  "3.4": { "Không có": 0, "Có nhưng không rõ ràng": 1.0, "Có ngân sách riêng theo từng quý/năm": 2.0, "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư": 3.0 }
};

// Bảng quy đổi cho câu hỏi multi-select (cộng dồn)
export const MULTI_SELECT_SCORES: Record<string, Record<string, number>> = {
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
// CÁC LỰA CHỌN PHỦ ĐỊNH ĐỘC QUYỀN (EXCLUSIVE "KHÔNG")
// ==========================================
export const EXCLUSIVE_NONE_OPTIONS: Record<string, string[]> = {
  "2.1": ["Không sử dụng cloud"],
  "2.4": ["Không có"],
  "2.5": ["Không sử dụng"],
};

export function isExclusiveNoneOption(questionId: string, option: string): boolean {
  return EXCLUSIVE_NONE_OPTIONS[questionId]?.includes(option) ?? false;
}

