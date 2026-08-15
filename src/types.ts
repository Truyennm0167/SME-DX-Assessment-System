// ==========================================
// FILE DESIGN: src/types.ts
// QUẢN LÝ KIỂU DỮ LIỆU & BỘ TIÊU CHÍ KHẢO SÁT CHUNG (PHỤ LỤC I)
// ==========================================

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
  id: string; // survey_id
  enterprise_id: string;
  industry_id: number;
  tax_id: string;
  enterprise_name: string;
  address?: string;
  main_field?: string;
  status: "in_progress" | "completed";
  current_group: number;
  answers: Record<string, any>;
  chatHistory: ChatMessage[];
}

export interface Question {
  id: string;
  type: "select" | "multi";
  label: string;
  description?: string;
  options: string[];
}

export interface QuestionGroup {
  id: number;
  title: string;
  description: string;
  questions: Question[];
}

export const EXCLUSIVE_NONE_OPTIONS: Record<string, string[]> = {
  "2.1": ["Không sử dụng cloud"],
  "2.4": ["Không có"],
  "2.5": ["Không sử dụng"],
};

export function isExclusiveNoneOption(questionId: string, option: string): boolean {
  return EXCLUSIVE_NONE_OPTIONS[questionId]?.includes(option) ?? false;
}

// 7 nhóm câu hỏi theo Phụ lục I - Dành cho doanh nghiệp SME
export const QUESTION_GROUPS: QuestionGroup[] = [
  {
    id: 1,
    title: "Mục 1: Thông tin Doanh nghiệp",
    description: "Khảo sát quy mô cơ bản của doanh nghiệp nhỏ và vừa để ước lượng tiềm lực chuyển đổi số.",
    questions: [
      {
        id: "1.1",
        type: "select",
        label: "Câu 1.1. Doanh nghiệp Anh/Chị hiện có bao nhiêu người?",
        options: ["Dưới 10 người", "10–49 người", "50–199 người", "Từ 200 người trở lên"]
      },
      {
        id: "1.2",
        type: "select",
        label: "Câu 1.2. Doanh thu năm gần nhất của doanh nghiệp Anh/Chị khoảng bao nhiêu (tỷ VNĐ)?",
        options: ["Dưới 2 tỷ VNĐ", "2-dưới 5 tỷ VNĐ", "5-10 tỷ", "Trên 10 tỷ"]
      }
    ]
  },
  {
    id: 2,
    title: "Mục 2: Mức độ thâm nhập của công nghệ số",
    description: "Đánh giá các giải pháp kỹ thuật số hiện tại doanh nghiệp đang triển khai và mức độ tự động hóa.",
    questions: [
      {
        id: "2.1",
        type: "multi",
        label: "Câu 2.1. Doanh nghiệp Anh/Chị có sử dụng giải pháp đám mây (cloud) để lưu trữ hoặc vận hành không? Của nhà cung cấp nào?",
        options: ["Không sử dụng cloud", "VNPT", "Viettel", "FPT", "Google", "Microsoft", "Amazon", "Khác"]
      },
      {
        id: "2.2",
        type: "select",
        label: "Câu 2.2. Trình độ tự động hóa trong quy trình kinh doanh tại doanh nghiệp Anh/Chị hiện tại ở mức nào?",
        options: ["Không có", "Thấp", "Trung bình", "Cao", "Hoàn toàn tự động hóa"]
      },
      {
        id: "2.3",
        type: "select",
        label: "Câu 2.3. Doanh nghiệp Anh/Chị có sử dụng công cụ phân tích dữ liệu để hỗ trợ ra quyết định không?",
        options: ["Không", "Có, thủ công (Excel, bảng thống kê)", "Có, hệ thống báo cáo, dashboard", "Có, sử dụng phân tích nâng cao (AI, ML)"]
      },
      {
        id: "2.4",
        type: "multi",
        label: "Câu 2.4. Doanh nghiệp Anh/Chị có triển khai các biện pháp an toàn thông tin/cybersecurity không?",
        options: [
          "Không có",
          "Chỉ dùng phần mềm diệt virus cơ bản",
          "Có backup dữ liệu định kỳ",
          "Có chính sách bảo mật và phân quyền",
          "Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)"
        ]
      },
      {
        id: "2.5",
        type: "multi",
        label: "Câu 2.5. Anh/Chị đang sử dụng các kênh giao tiếp nào với khách hàng?",
        options: [
          "Không sử dụng",
          "Email",
          "Mạng xã hội (Facebook, Instagram...)",
          "Ứng dụng di động riêng",
          "Tích hợp chatbot hoặc chăm sóc tự động",
          "Website hỗ trợ đặt hàng/CSKH"
        ]
      },
      {
        id: "2.6",
        type: "select",
        label: "Câu 2.6. Anh/Chị tự đánh giá sự thâm nhập của công nghệ số vào doanh nghiệp mình ở mức độ nào?",
        options: ["Không có", "Thấp", "Trung bình", "Cao", "Hoàn toàn số hóa"]
      }
    ]
  },
  {
    id: 3,
    title: "Mục 3: Nhận thức và Chiến lược Chuyển đổi số",
    description: "Đo lường sự hiểu biết của ban điều hành, mức độ phân bổ vốn và cam kết nhân sự dài hạn.",
    questions: [
      {
        id: "3.1",
        type: "select",
        label: "Câu 3.1. Anh/Chị hiểu về chuyển đổi số và lợi ích của nó đến mức nào?",
        options: ["Không biết", "Biết sơ sơ", "Hiểu khái niệm cơ bản", "Hiểu khá rõ", "Hiểu rõ và chủ động áp dụng"]
      },
      {
        id: "3.2",
        type: "select",
        label: "Câu 3.2. Doanh nghiệp Anh/Chị có kế hoạch hay chiến lược cho chuyển đổi số không?",
        options: ["Chưa có", "Đang cân nhắc", "Đã lên kế hoạch sơ bộ", "Đang triển khai", "Có chiến lược rõ ràng"]
      },
      {
        id: "3.3",
        type: "select",
        label: "Câu 3.3. Ai đang phụ trách chuyển đổi số tại doanh nghiệp Anh/Chị?",
        options: ["Không có ai", "Chủ doanh nghiệp tự làm", "Có bộ phận IT phụ trách", "Có đội ngũ chuyên trách"]
      },
      {
        id: "3.4",
        type: "select",
        label: "Câu 3.4. Doanh nghiệp có ngân sách riêng cho chuyển đổi số không?",
        options: ["Không có", "Có nhưng không rõ ràng", "Có ngân sách riêng theo từng quý/năm", "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư"]
      }
    ]
  },
  {
    id: 4,
    title: "Mục 4: Khó khăn gặp phải và Nhu cầu hỗ trợ",
    description: "Nhận diện rào cản nhân sự, nguồn lực và yêu cầu đào tạo chuyên môn.",
    questions: [
      {
        id: "4.1",
        type: "multi",
        label: "Câu 4.1. Rào cản lớn nhất khi chuyển đổi số tại doanh nghiệp Anh/Chị là gì?",
        options: [
          "Thiếu ngân sách",
          "Thiếu kiến thức/kỹ năng",
          "Thiếu nhân lực chuyên trách",
          "Không thấy rõ tính cần thiết",
          "Không có hỗ trợ tư vấn từ bên ngoài",
          "Không tìm được đối tác công nghệ phù hợp"
        ]
      },
      {
        id: "4.2",
        type: "multi",
        label: "Câu 4.2. Anh/Chị cần hỗ trợ gì để thúc đẩy quá trình chuyển đổi số?",
        options: [
          "Đào tạo kỹ năng số chuyên môn",
          "Tư vấn giải pháp, lộ trình thực tế",
          "Vốn, hỗ trợ trợ cấp tài chính",
          "Cung cấp công cụ/phần mềm miễn phí sử dụng thử",
          "Kết nối với chuyên gia đầu ngành"
        ]
      },
      {
        id: "4.3",
        type: "select",
        label: "Câu 4.3. Anh/Chị có sẵn sàng đầu tư vào công nghệ số trong 12 tháng tới không?",
        options: ["Có", "Không", "Còn phân vân"]
      },
      {
        id: "4.4",
        type: "select",
        label: "Câu 4.4. Doanh nghiệp có từng nhận hỗ trợ từ các chương trình quốc gia hoặc hiệp hội (nếu có)?",
        options: [
          "Không",
          "Có nghe nhưng chưa tham gia",
          "Đã từng nộp đăng ký",
          "Đang tham gia chương trình hỗ trợ (ví dụ: RDX, SMEdx...)"
        ]
      }
    ]
  },
  {
    id: 5,
    title: "Mục 5: Kết quả và Định hướng phát triển",
    description: "Đánh giá hiệu quả trước đây và mục tiêu tăng trưởng dài hạn.",
    questions: [
      {
        id: "5.1",
        type: "multi",
        label: "Câu 5.1. Mục tiêu chính khi chuyển đổi số của doanh nghiệp bạn là gì?",
        options: ["Tăng doanh thu", "Tối ưu hóa chi phí", "Nâng cao năng suất nhân sự", "Tăng trải nghiệm khách hàng", "Mở rộng phân khúc thị trường", "Đổi mới sản xuất sản phẩm/dịch vụ"]
      },
      {
        id: "5.2",
        type: "select",
        label: "Câu 5.2. Anh/Chị đánh giá mức độ sẵn sàng chuyển đổi số của doanh nghiệp mình ở mức nào?",
        options: ["Rất thấp", "Thấp", "Trung bình", "Cao", "Rất cao"]
      },
      {
        id: "5.3",
        type: "select",
        label: "Câu 5.3. Những nỗ lực chuyển đổi số trước đây của Anh/Chị có hiệu quả không?",
        options: ["Không thành công", "Rất ít hiệu quả", "Tạm ổn", "Tương đối thành công", "Rất thành công"]
      }
    ]
  }
];
