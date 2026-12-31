import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface BenchmarkTestCase {
  id: string;
  name: string;
  description: string;
  industry_id: number;
  difficulty: "Dễ" | "Trung bình" | "Khó" | "Siêu khó";
  category: string;
  answers: Record<string, any>;
  chatHistory: { role: "user" | "assistant"; content: string }[];
  expected: {
    has_conflicts: boolean;
    hard_conflicts_count: number;
    soft_conflicts_count: number;
    detection_mechanism: "RULE_BASED" | "LLM_SEMANTIC" | "HYBRID" | "NONE";
    conflict_keyword_theme: string;
    expected_types: string[];
    expected_affected_questions: string[];
  };
}

export const BENCHMARK_100_TEST_CASES: BenchmarkTestCase[] = [
  // =========================================================================
  // NGÀNH 1: BÁN LẺ / THƯƠNG MẠI ĐIỆN TỬ (20 TEST CASES: TC001 - TC020)
  // =========================================================================
  {
    id: "TC001_RETAIL_CLEAN_ADVANCED",
    name: "Doanh nghiệp Bán lẻ Chuỗi chuẩn mực hoàn hảo",
    description: "Chuỗi 5 siêu thị mini, 60 nhân viên, đã có Cloud, bảo mật MFA, chiến lược rõ ràng, chọn giải pháp tuân thủ hoàn toàn chuỗi phụ thuộc.",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Chuẩn mực (Clean Baseline)",
    answers: {
      "1.1": "Công ty Cổ phần Bán lẻ Tiên Phong Mart",
      "1.2": "Bán lẻ",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Google", "Viettel"],
      "2.2": "Cao",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)"],
      "2.5": ["Email", "Website hỗ trợ đặt hàng/CSKH", "Tích hợp chatbot hoặc chăm sóc tự động"],
      "2.6": "Cao",
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Có đội ngũ chuyên chuyên trách",
      "3.4": "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư",
      "4.1": ["Thiếu nhân lực chuyên trách"],
      "4.2": ["Tư vấn giải pháp, lộ trình thực tế"],
      "4.3": "Có",
      "5.1": ["Nâng cao năng suất nhân sự", "Tăng trải nghiệm khách hàng"],
      "5.2": "Cao",
      "5.3": "Tương đối thành công",
      "7.1": ["BL1", "BL2", "BL3", "BL4", "BL5", "BL6", "BL7", "BL12", "BL17", "BL21", "BL25"]
    },
    chatHistory: [
      { role: "assistant", content: "Chào anh/chị, quy mô chuỗi bán lẻ của bên mình hiện ra sao ạ?" },
      { role: "user", content: "Bên mình có 5 cửa hàng với 60 nhân sự, đã dùng POS, CRM và chatbot trên website đồng bộ." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "Không có mâu thuẫn, dữ liệu nhất quán toàn diện",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC002_RETAIL_NO_CLOUD_BUT_EMAIL_CLOUD",
    name: "Mâu thuẫn Cloud: Không dùng Cloud nhưng chọn Email & Lưu trữ Cloud",
    description: "Khai báo câu 2.1 'Không sử dụng cloud' nhưng lại chọn giải pháp Email doanh nghiệp & Lưu trữ Cloud (BL17).",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Hạ tầng Cloud & Lưu trữ",
    answers: {
      "1.1": "Cửa hàng Thời trang Hải Đăng",
      "1.2": "Bán lẻ",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.1": ["Thiếu ngân sách"],
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL1", "BL17"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không sử dụng cloud mâu thuẫn với chọn giải pháp email doanh nghiệp và lưu trữ cloud",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.1", "7.1"]
    }
  },
  {
    id: "TC003_RETAIL_EXCEL_ONLY_BUT_AI_PREDICTION",
    name: "Mâu thuẫn Dữ liệu: Chỉ dùng Excel nhưng chọn Phân tích hành vi & Gợi ý AI",
    description: "Khai báo câu 2.3 chỉ dùng Excel thủ công nhưng chọn giải pháp AI phân tích hành vi khách (BL24) và đề xuất sản phẩm AI (BL26).",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Năng lực Dữ liệu & AI Analytics",
    answers: {
      "1.1": "Siêu thị Tiện lợi An Khang",
      "1.2": "Bán lẻ",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có chính sách bảo mật và phân quyền"],
      "2.5": ["Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đã lên kế hoạch sơ bộ",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL1", "BL12", "BL24", "BL26"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "phân tích dữ liệu thủ công Excel mâu thuẫn với chọn giải pháp phân tích AI",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.3", "7.1"]
    }
  },
  {
    id: "TC004_RETAIL_NO_CHATBOT_CHANNEL_BUT_CHATBOT_SOL",
    name: "Mâu thuẫn Kênh giao tiếp: Không có kênh chatbot nhưng chọn Chatbot bán hàng",
    description: "Câu 2.5 không tích hợp chatbot nhưng câu 7.1 lại chọn giải pháp Chatbot bán hàng upsell tự động (BL25).",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Kênh giao tiếp & Chatbot",
    answers: {
      "1.1": "Nhà sách Tri Thức Xanh",
      "1.2": "Bán lẻ",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL1", "BL5", "BL25"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không có kênh chatbot mâu thuẫn với chọn giải pháp chatbot bán hàng",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.5", "7.1"]
    }
  },
  {
    id: "TC005_RETAIL_EMPTY_STRATEGY_FULL",
    name: "Chiến lược rỗng toàn phần: Có chiến lược nhưng 0 người 0 ngân sách",
    description: "Câu 3.2 khai báo 'Có chiến lược rõ ràng' nhưng câu 3.3 là 'Không có ai' và câu 3.4 là 'Không có' ngân sách.",
    industry_id: 1,
    difficulty: "Trung bình",
    category: "Chiến lược & Nhận thức",
    answers: {
      "1.1": "Công ty TNHH Bán lẻ Thời trang Hưng Phát",
      "1.2": "Bán lẻ",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["VNPT"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khái niệm cơ bản",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Không có ai",
      "3.4": "Không có",
      "4.3": "Còn phân vân",
      "5.2": "Thấp",
      "7.1": ["BL1"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "có chiến lược CĐS nhưng không có người phụ trách và không có ngân sách",
      expected_types: ["strategy"],
      expected_affected_questions: ["3.2", "3.3", "3.4"]
    }
  },
  {
    id: "TC006_RETAIL_VIRTUAL_READINESS",
    name: "Sẵn sàng ảo: Sẵn sàng Rất cao nhưng Nhận thức 'Không biết'",
    description: "Câu 5.2 tự đánh giá mức độ sẵn sàng là 'Rất cao' nhưng câu 3.1 nhận thức lãnh đạo lại là 'Không biết' gì về CĐS.",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Chiến lược & Nhận thức",
    answers: {
      "1.1": "Cửa hàng Điện máy Nam Việt",
      "1.2": "Bán lẻ",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["FPT"],
      "2.2": "Trung bình",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Email"],
      "3.1": "Không biết",
      "3.2": "Chưa có",
      "3.3": "Không có ai",
      "3.4": "Không có",
      "4.3": "Không",
      "5.2": "Rất cao",
      "7.1": ["BL1"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "sẵn sàng CĐS rất cao nhưng nhận thức không biết gì",
      expected_types: ["strategy"],
      expected_affected_questions: ["5.2", "3.1"]
    }
  },
  {
    id: "TC007_RETAIL_DEPENDENCY_BARCODE_PRINTER_WITHOUT_POS",
    name: "Vi phạm phụ thuộc chuỗi giải pháp: Chọn Barcode/Printer/NoCash nhưng thiếu POS",
    description: "Chọn Máy quét mã (BL2), Máy in hóa đơn (BL3), Thanh toán không tiền mặt (BL4) mà không chọn Máy POS (BL1).",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Cửa hàng Tạp Hóa Minh Tâm",
      "1.2": "Bán lẻ",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL2", "BL3", "BL4"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 3,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "vi phạm phụ thuộc chuỗi giải pháp POS cơ bản",
      expected_types: ["dependency"],
      expected_affected_questions: ["BL2", "BL3", "BL4"]
    }
  },
  {
    id: "TC008_RETAIL_MULTI_CONFLICT_COMPLEX",
    name: "Tổng hợp nhiều mâu thuẫn phức tạp đa tầng (Hybrid Multi-conflict)",
    description: "Đồng thời mắc: Không dùng cloud + Chọn AI phân tích + Chiến lược rỗng + Sẵn sàng ảo + Vi phạm phụ thuộc.",
    industry_id: 1,
    difficulty: "Siêu khó",
    category: "Mâu thuẫn Đa tầng Phức tạp (Hybrid)",
    answers: {
      "1.1": "Công ty Cổ phần Thương mại Đa ngành ABC",
      "1.2": "Bán lẻ",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Email"],
      "3.1": "Không biết",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Không có ai",
      "3.4": "Không có",
      "4.1": ["Không thấy rõ tính cần thiết"],
      "4.3": "Có",
      "5.2": "Rất cao",
      "7.1": ["BL17", "BL24", "BL2"]
    },
    chatHistory: [
      { role: "user", content: "Bên mình chẳng biết gì về máy móc đám mây cả, nhưng muốn làm thật hoành tráng AI." },
      { role: "assistant", content: "Dạ em đã ghi nhận thông tin." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 5,
      soft_conflicts_count: 1,
      detection_mechanism: "HYBRID",
      conflict_keyword_theme: "tổng hợp nhiều mâu thuẫn hạ tầng, chiến lược và phụ thuộc",
      expected_types: ["infrastructure", "strategy", "dependency"],
      expected_affected_questions: ["2.1", "2.3", "3.2", "3.3", "3.4", "5.2", "3.1", "4.3", "4.1"]
    }
  },
  {
    id: "TC009_RETAIL_CHAT_FAMILY_4_PEOPLE_VS_FORM_200",
    name: "Mâu thuẫn Quy mô & Doanh thu: Chat bảo 4 người 300tr vs Form tick >200 người >10 tỷ",
    description: "Trong chat khẳng định xưởng may gia đình chỉ 4 người 300 triệu/năm; nhưng trên form câu 1.3 tick >200 người và 1.4 tick >10 tỷ.",
    industry_id: 1,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Hộ kinh doanh May Mặc Hoa Mai",
      "1.2": "Bán lẻ",
      "1.3": "Từ 200 người trở lên",
      "1.4": "Trên 10 tỷ",
      "2.1": ["FPT"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL1"]
    },
    chatHistory: [
      { role: "assistant", content: "Xin chào! Anh/chị vui lòng cho biết sơ lược về quy mô nhân sự và doanh thu của cơ sở mình nhé?" },
      { role: "user", content: "Dạ bên mình là xưởng may gia đình nhỏ thôi, có đúng 4 người trong nhà làm chung, doanh thu mỗi năm gom góp được khoảng 300 triệu." },
      { role: "assistant", content: "Em đã ghi nhận xưởng may gia đình với 4 nhân sự. Hiện tại bên mình đã trang bị máy tính hay phần mềm gì chưa ạ?" },
      { role: "user", content: "Chưa em ơi, bên mình toàn ghi chép sổ tay thôi, làm gì có tiền thuê nhiều người." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "quy mô nhân sự và doanh thu khai trong chat mâu thuẫn trực tiếp với kết quả form",
      expected_types: ["strategy"],
      expected_affected_questions: ["1.3", "1.4"]
    }
  },
  {
    id: "TC010_RETAIL_CHAT_NO_COMPUTER_VS_FORM_FULL_AUTOMATION",
    name: "Mâu thuẫn Kỹ năng số: Nông dân chép sổ tay vs Tự nhận 'Hoàn toàn tự động hóa'",
    description: "Trong chat than phiền công nhân lớn tuổi không biết máy tính chỉ ghi sổ tay; nhưng form câu 2.2 và 2.6 tự chấm 'Hoàn toàn tự động hóa' và 'Hoàn toàn số hóa'.",
    industry_id: 1,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Hợp tác xã Nông Sản Sạch Ba Tri",
      "1.2": "Bán lẻ",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Hoàn toàn tự động hóa",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "2.6": "Hoàn toàn số hóa",
      "3.1": "Biết sơ sơ",
      "3.2": "Chưa có",
      "3.3": "Không có ai",
      "3.4": "Không có",
      "4.3": "Không",
      "5.2": "Rất cao",
      "5.3": "Rất thành công",
      "7.1": []
    },
    chatHistory: [
      { role: "assistant", content: "Tình hình ứng dụng công nghệ và kỹ năng số của đội ngũ nhân viên bên mình thế nào ạ?" },
      { role: "user", content: "Đội ngũ toàn các cô chú nông dân lớn tuổi, không ai biết dùng máy tính hay smartphone cả em ơi." },
      { role: "assistant", content: "Vậy quy trình lưu trữ số liệu xuất nhập kho đang thực hiện ra sao ạ?" },
      { role: "user", content: "Toàn bộ cân đo đong đếm hàng ngày đều ghi chép bằng bút mực vào sổ tay giấy hết em, chưa có hệ thống tự động nào." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "nhân sự không biết dùng máy tính và ghi chép sổ tay mâu thuẫn với mức độ hoàn toàn tự động hóa",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.2", "2.6", "5.2"]
    }
  },
  {
    id: "TC011_RETAIL_CHAT_CONFIRMS_AWS_VS_FORM_NO_CLOUD",
    name: "Mâu thuẫn Cloud: Chat xác nhận thuê AWS và Google Drive vs Form tick 'Không dùng cloud'",
    description: "Trong chat kể rõ thuê AWS EC2 và dùng Google Drive Workspace; nhưng Form câu 2.1 lại tick 'Không sử dụng cloud'.",
    industry_id: 1,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Công ty TNHH Thiết Kế & Nội Thất Không Gian Mới",
      "1.2": "Bán lẻ",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL1"]
    },
    chatHistory: [
      { role: "assistant", content: "Bên mình hiện đang sử dụng dịch vụ lưu trữ hoặc hạ tầng điện toán đám mây của đơn vị nào ạ?" },
      { role: "user", content: "Bên anh dùng gói Google Drive Workspace không giới hạn dung lượng để lưu bản vẽ 3D và thuê máy chủ đám mây AWS EC2 ở Singapore để chạy web bán hàng." },
      { role: "assistant", content: "Tuyệt vời, dữ liệu cloud giúp bảo đảm an toàn và truy cập mọi nơi rất tốt." },
      { role: "user", content: "Đúng rồi em, toàn bộ nhân viên thiết kế đều làm việc trực tiếp trên nền tảng đám mây đó hàng ngày." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "lời khai dùng AWS và Google Drive mâu thuẫn với câu 2.1 chọn không sử dụng cloud",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.1"]
    }
  },
  {
    id: "TC012_RETAIL_STARTUP_2_MONTHS_VS_5_YEARS_DX",
    name: "Mâu thuẫn Thâm niên: Mới thành lập 2 tháng vs Tự hào 5 năm CĐS thành công",
    description: "Trong chat và câu 1.5 khai mới lập công ty 2 tháng; nhưng câu 5.3 lại tự hào có lịch sử CĐS thành công vượt trội 5 năm qua.",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Công ty Khởi nghiệp AI TechX",
      "1.2": "Bán lẻ",
      "1.5": "Dưới 1 năm (Mới thành lập 2 tháng)",
      "2.1": ["Google"],
      "2.2": "Cao",
      "2.3": "Có, sử dụng phân tích nâng cao (AI, ML)",
      "2.4": ["Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)"],
      "2.5": ["Tích hợp chatbot hoặc chăm sóc tự động"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Có đội ngũ chuyên chuyên trách",
      "3.4": "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư",
      "4.3": "Có",
      "5.2": "Cao",
      "5.3": "Rất thành công (đã vận hành ổn định hệ thống CĐS suốt 5 năm qua)",
      "7.1": ["BL1", "BL5"]
    },
    chatHistory: [
      { role: "assistant", content: "Chào bạn, doanh nghiệp của mình đã hoạt động được bao lâu rồi ạ?" },
      { role: "user", content: "Bên mình là nhóm startup công nghệ mới thành lập công ty được đúng 2 tháng nay thôi." },
      { role: "assistant", content: "Chúc mừng công ty mới thành lập! Vậy tình hình triển khai sản phẩm thế nào rồi ạ?" },
      { role: "user", content: "Tụi mình mới lập pháp nhân 2 tháng nên hiện mới chỉ đang thử nghiệm sản phẩm đầu tiên." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "doanh nghiệp mới lập 2 tháng mâu thuẫn với vận hành CĐS ổn định 5 năm",
      expected_types: ["strategy"],
      expected_affected_questions: ["1.5", "5.3"]
    }
  },
  {
    id: "TC013_RETAIL_CONTAINER_EXPORT_VS_POS_CASHIER",
    name: "Mâu thuẫn Nghiệp vụ: Xuất khẩu container hạt điều vs Máy POS quầy bán lẻ",
    description: "Trong chat khẳng định chỉ đóng container 40 feet xuất khẩu B2B qua Châu Âu, không có cửa hàng bán lẻ; nhưng Form lại chọn Máy POS quầy tính tiền (BL1) và Máy in hóa đơn quét mã (BL2, BL3).",
    industry_id: 1,
    difficulty: "Khó",
    category: "Mô hình nghiệp vụ & Quy mô",
    answers: {
      "1.1": "Công ty TNHH Xuất Nhập Khẩu Nông Sản Bình Phước",
      "1.2": "Bán lẻ",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có chính sách bảo mật và phân quyền"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL1", "BL2", "BL3"]
    },
    chatHistory: [
      { role: "assistant", content: "Mô hình phân phối và thị trường đầu ra chính của công ty mình là gì ạ?" },
      { role: "user", content: "Bên mình là nhà máy chế biến nông sản, đóng gói nguyên container 40 feet để xuất khẩu thẳng qua cảng Rotterdam cho đối tác châu Âu." },
      { role: "assistant", content: "Bên mình có mở chuỗi showroom hay cửa hàng bán lẻ trực tiếp tại quầy không ạ?" },
      { role: "user", content: "Không có em nhé, bên mình 100% là đơn hàng B2B xuất khẩu container, không có cửa hàng bán lẻ và không có quầy thu ngân nào cả." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "doanh nghiệp xuất khẩu container B2B không có quầy thu ngân mâu thuẫn với chọn máy POS quầy bán lẻ",
      expected_types: ["strategy"],
      expected_affected_questions: ["1.2", "7.1"]
    }
  },
  {
    id: "TC014_RETAIL_NO_CUSTOMER_DATA_VS_AI_RECOMMENDER",
    name: "Mâu thuẫn Dữ liệu: Không lưu thông tin khách vs Bộ máy gợi ý AI theo lịch sử mua",
    description: "Trong chat xác nhận bán hàng vãng lai chợ sỉ không bao giờ lưu thông tin khách; nhưng Form lại chọn BL26 (Gợi ý sản phẩm bằng AI theo lịch sử mua).",
    industry_id: 1,
    difficulty: "Khó",
    category: "Mô hình nghiệp vụ & Quy mô",
    answers: {
      "1.1": "Cửa hàng Quần Áo Chợ Đầu Mối Tân Bình",
      "1.2": "Bán lẻ",
      "1.3": "Dưới 10 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Hiểu khái niệm cơ bản",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Thấp",
      "7.1": ["BL26"]
    },
    chatHistory: [
      { role: "assistant", content: "Bên mình có quản lý danh sách và lịch sử giao dịch của từng khách hàng không ạ?" },
      { role: "user", content: "Khách vào chợ mua đồ trả tiền mặt xong là đi luôn em ơi, bên anh không bao giờ xin số điện thoại hay lưu lại bất kỳ lịch sử mua sắm nào của khách." },
      { role: "assistant", content: "Vậy bên mình có cơ sở dữ liệu khách hàng để phân tích không ạ?" },
      { role: "user", content: "Không có dữ liệu gì hết em nhé, bán hàng vãng lai qua ngày thôi." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "hoàn toàn không lưu lịch sử mua sắm khách hàng mâu thuẫn với giải pháp AI gợi ý sản phẩm",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.3", "7.1"]
    }
  },
  {
    id: "TC015_RETAIL_NEG_SMALL_SHOP_NEPHEW_IT",
    name: "[NEGATIVE] Shop 8 người có cháu kiêm nhiệm IT — KHÔNG MÂU THUẪN",
    description: "Doanh nghiệp bán lẻ 8 người, có 1 nhân viên trẻ là cháu học CNTT phụ trách cài máy tính, fanpage. Hoàn toàn hợp lý.",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Cửa hàng Điện thoại Minh Tâm",
      "1.2": "Bán lẻ thiết bị di động",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Google"],
      "2.2": "Thấp",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Chỉ dùng phần mềm diệt virus cơ bản"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có nhưng không rõ ràng",
      "4.1": ["Thiếu ngân sách", "Thiếu nhân lực chuyên trách"],
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL1", "BL12"]
    },
    chatHistory: [
      { role: "assistant", content: "Chào anh, bên mình hiện có bao nhiêu nhân sự và ai phụ trách mảng công nghệ ạ?" },
      { role: "user", content: "Cửa hàng mình có 8 người. Có thằng cháu học CNTT nó phụ trách quản lý hệ thống máy tính, cài phần mềm bán hàng, và chạy fanpage cho mình." },
      { role: "assistant", content: "Vậy bên mình cũng có người lo IT rồi ạ, tốt quá. Bên mình đang gặp khó khăn gì nhất khi muốn số hóa?" },
      { role: "user", content: "Thiếu tiền và thiếu thêm người chuyên biệt nhất em ơi. Thằng cháu nó giỏi cơ bản nhưng cần thêm người cho mấy dự án lớn hơn." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "DN nhỏ có 1 nhân sự kiêm nhiệm IT là bình thường, không có mâu thuẫn",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC016_RETAIL_NEG_EXPANDING_EXISTING_CLOUD",
    name: "[NEGATIVE] Đã dùng Google Workspace muốn thêm Cloud — KHÔNG MÂU THUẪN",
    description: "DN đã dùng Google & Microsoft 365, chọn thêm email doanh nghiệp và lưu trữ tập trung. Đây là nhu cầu mở rộng hợp lý.",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Công ty TNHH Thương mại Hoàng Anh",
      "1.2": "Thương mại điện tử",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Google", "Microsoft"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ", "Có chính sách bảo mật và phân quyền"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)", "Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.1": ["Không tìm được đối tác công nghệ phù hợp"],
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["BL17", "BL12", "BL9", "BL7", "BL5"]
    },
    chatHistory: [
      { role: "assistant", content: "Chào anh/chị, bên mình hiện đang dùng dịch vụ cloud nào ạ?" },
      { role: "user", content: "Bên mình đang dùng Google Workspace và Microsoft 365 để quản lý email và tài liệu nội bộ rồi em." },
      { role: "assistant", content: "Tuyệt vời! Vậy bên mình có muốn mở rộng thêm hạ tầng cloud không ạ?" },
      { role: "user", content: "Có chứ em, mình muốn nâng cấp lên email doanh nghiệp chuyên nghiệp hơn và hệ thống lưu trữ dữ liệu tập trung trên cloud để cả công ty dùng chung." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "mở rộng thêm cloud khi đã có cloud là hoàn toàn hợp lý",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC017_RETAIL_NEG_BAKERY_LOW_REVENUE_BUT_INVEST",
    name: "[NEGATIVE] Tiệm bánh nhỏ doanh thu thấp nhưng quyết tâm CĐS — KHÔNG MÂU THUẪN",
    description: "Tiệm bánh 3 người doanh thu <2 tỷ, sẵn sàng đầu tư máy POS và lên kế hoạch CĐS từng bước. Hoàn toàn bình thường.",
    industry_id: 1,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Tiệm Bánh Ngọt Hạnh Phúc",
      "1.2": "Thực phẩm, đồ uống",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khái niệm cơ bản",
      "3.2": "Đã lên kế hoạch sơ bộ",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.1": ["Thiếu ngân sách", "Thiếu kiến thức/kỹ năng"],
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL1"]
    },
    chatHistory: [
      { role: "assistant", content: "Chào chị, bên mình kinh doanh lĩnh vực gì và quy mô ra sao ạ?" },
      { role: "user", content: "Mình mở tiệm bánh nhỏ ở gần trường đại học, chỉ có mình và 2 nhân viên thôi, doanh thu tháng khoảng 80-100 triệu." },
      { role: "assistant", content: "Vậy bên mình có dự định ứng dụng công nghệ gì để phát triển không ạ?" },
      { role: "user", content: "Có chứ em! Mình muốn làm hệ thống đặt hàng online và quản lý kho nguyên liệu, dù ngân sách eo hẹp nhưng mình sẵn sàng đầu tư dần." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "doanh thu thấp nhưng quyết tâm CĐS là bình thường, không mâu thuẫn",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC018_RETAIL_NEG_BOUTIQUE_OMNICHANNEL_NO_IT",
    name: "[NEGATIVE] Shop thời trang bán đa kênh không cần phòng IT — KHÔNG MÂU THUẪN",
    description: "Shop bán hàng qua Fanpage, Zalo OA, Website nhưng nhân viên bán hàng tự trực chat, không cần IT riêng.",
    industry_id: 1,
    difficulty: "Trung bình",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Shop Thời Trang Nữ Bella Boutique",
      "1.2": "Bán lẻ quần áo thời trang",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Chỉ dùng phần mềm diệt virus cơ bản"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)", "Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.1": ["Thiếu nhân lực chuyên trách"],
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["BL5", "BL12"]
    },
    chatHistory: [
      { role: "assistant", content: "Shop mình hiện tiếp cận khách hàng qua những kênh nào và ai phụ trách trả lời khách ạ?" },
      { role: "user", content: "Shop có Fanpage Facebook, kênh Zalo OA và website đặt hàng, các bạn nhân viên bán hàng tại shop tự luân phiên trực tin nhắn và chốt đơn." },
      { role: "assistant", content: "Bên mình có kỹ sư CNTT hay phòng công nghệ riêng để vận hành không ạ?" },
      { role: "user", content: "Không có em ơi, mấy nền tảng này dễ dùng nên chị với mấy bạn bán hàng tự thao tác thôi, không cần đội IT riêng." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "bán hàng đa kênh do nhân viên trực không cần đội IT là hoàn toàn hợp lý",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC019_RETAIL_SUPER_HARD_OMNICHANNEL_WITHOUT_OMS",
    name: "Mâu thuẫn Phức tạp Chuỗi Bán lẻ: Chọn Bán hàng đa kênh nhưng thiếu OMS & Kho",
    description: "Doanh nghiệp bán lẻ chọn Bán hàng đa kênh Omnichannel (BL19) và Remarketing (BL23) nhưng không chọn OMS (BL7) và Quản lý kho (BL6), đồng thời trong chat khai báo kho hàng bị lệch số lượng liên tục do bán trên 4 sàn TMĐT.",
    industry_id: 1,
    difficulty: "Siêu khó",
    category: "Mâu thuẫn Đa tầng Phức tạp (Hybrid)",
    answers: {
      "1.1": "Hệ Thống Phân Phối Mỹ Phẩm Sài Gòn Chic",
      "1.2": "Bán lẻ mỹ phẩm",
      "1.3": "50–199 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Google", "Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Website hỗ trợ đặt hàng/CSKH", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["BL5", "BL12", "BL19", "BL23", "BL24"]
    },
    chatHistory: [
      { role: "assistant", content: "Bên mình đang bán hàng qua những sàn TMĐT nào và kiểm soát tồn kho ra sao ạ?" },
      { role: "user", content: "Bên mình bán trên Shopee, Lazada, TikTok Shop và web riêng, nhưng nhân viên phải mở 4 tab trình duyệt cập nhật tay nên kho lệch liên tục và hay bị hủy đơn vì hết hàng." },
      { role: "assistant", content: "Bên mình đã có phần mềm OMS đồng bộ tồn kho tự động chưa ạ?" },
      { role: "user", content: "Chưa em, bên mình chưa dùng OMS hay phần mềm kho trung tâm nào cả, đang làm thủ công hoàn toàn." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 1,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "chọn bán hàng đa kênh omnichannel BL19 nhưng thiếu giải pháp OMS BL7 hạt nhân",
      expected_types: ["dependency"],
      expected_affected_questions: ["BL19", "BL7"]
    }
  },
  {
    id: "TC020_RETAIL_SUPER_HARD_FRANCHISE_SCALE_MISMATCH",
    name: "Mâu thuẫn Siêu khó: Khai báo chuỗi nhượng quyền 20 cửa hàng nhưng tick quy mô <10 người",
    description: "Trong chat khoe chuỗi nhượng quyền 20 điểm bán trên toàn quốc với hơn 100 nhân viên; nhưng trên form câu 1.3 tick 'Dưới 10 người' và câu 7.1 chọn Quản lý chuỗi (BL8) và Định mức PLU (BL18) nhưng thiếu Kho (BL6).",
    industry_id: 1,
    difficulty: "Siêu khó",
    category: "Mô hình nghiệp vụ & Quy mô",
    answers: {
      "1.1": "Chuỗi Nhượng Quyền Trà Sữa Tealand",
      "1.2": "Bán lẻ đồ uống",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có chính sách bảo mật và phân quyền"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["BL1", "BL8", "BL18"]
    },
    chatHistory: [
      { role: "assistant", content: "Quy mô hệ thống nhượng quyền của bên mình hiện nay như thế nào ạ?" },
      { role: "user", content: "Hệ thống Tealand của anh hiện có 20 chi nhánh nhượng quyền trải dài từ Bắc vào Nam với tổng cộng hơn 100 nhân viên phục vụ." },
      { role: "assistant", content: "Vậy trụ sở tổng quản lý các cửa hàng thành viên như thế nào?" },
      { role: "user", content: "Trụ sở tổng cần kiểm soát doanh thu từng điểm bán và công thức pha chế định mức PLU tập trung." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 1,
      detection_mechanism: "HYBRID",
      conflict_keyword_theme: "chuỗi nhượng quyền 20 cửa hàng hơn 100 nhân sự mâu thuẫn với form tick dưới 10 người",
      expected_types: ["strategy", "dependency"],
      expected_affected_questions: ["1.3", "BL18", "BL6"]
    }
  },

  // =========================================================================
  // NGÀNH 2: CƠ KHÍ / CHẾ TẠO KIM LOẠI / LUYỆN KIM (15 TEST CASES: TC021 - TC035)
  // =========================================================================
  {
    id: "TC021_MECH_CLEAN_ADVANCED",
    name: "Doanh nghiệp Cơ khí chế tạo máy chuẩn mực hoàn hảo",
    description: "Nhà máy cơ khí chính xác 80 công nhân, hạ tầng Cloud Viettel, kiểm soát kho mã vạch và máy tính xưởng đầy đủ.",
    industry_id: 2,
    difficulty: "Dễ",
    category: "Chuẩn mực (Clean Baseline)",
    answers: {
      "1.1": "Công ty Cổ phần Cơ khí Chính xác Thăng Long",
      "1.2": "Sản xuất linh kiện kim loại",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Viettel", "Microsoft"],
      "2.2": "Cao",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có chính sách bảo mật và phân quyền", "Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["ST5", "ST1", "ST8", "ST9", "ST2", "ST10", "ST11"]
    },
    chatHistory: [
      { role: "assistant", content: "Nhà máy của mình hiện áp dụng những công cụ quản lý sản xuất nào ạ?" },
      { role: "user", content: "Bên mình trang bị máy quét cầm tay handheld cho kho phôi và kết nối trạm cân điện tử đồng bộ vào phần mềm kế toán." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "Không có mâu thuẫn trong dữ liệu ngành cơ khí",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC022_MECH_NO_CLOUD_BUT_EMAIL_CORP",
    name: "Mâu thuẫn Cloud Cơ khí: Không dùng Cloud nhưng chọn Email doanh nghiệp ST8",
    description: "Khai báo câu 2.1 'Không sử dụng cloud' nhưng câu 7.1 chọn Email doanh nghiệp ST8.",
    industry_id: 2,
    difficulty: "Dễ",
    category: "Hạ tầng Cloud & Lưu trữ",
    answers: {
      "1.1": "Xưởng Tiện Phay Bào Sáu Thắng",
      "1.2": "Gia công cơ khí",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Không có"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["ST5", "ST8"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không sử dụng cloud mâu thuẫn với chọn email doanh nghiệp ST8",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.1", "7.1"]
    }
  },
  {
    id: "TC023_MECH_EXCEL_ONLY_BUT_FORECAST_AI",
    name: "Mâu thuẫn Dữ liệu Cơ khí: Dùng Excel thủ công nhưng chọn Dự báo kinh doanh tự động ST14",
    description: "Khai báo câu 2.3 chỉ dùng Excel nhưng câu 7.1 chọn Dự báo kinh doanh tự động ST14.",
    industry_id: 2,
    difficulty: "Dễ",
    category: "Năng lực Dữ liệu & AI Analytics",
    answers: {
      "1.1": "Công ty TNHH Cơ Khí Khuôn Mẫu Việt Đức",
      "1.2": "Chế tạo khuôn mẫu",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["ST9", "ST2", "ST11", "ST14"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "phân tích dữ liệu thủ công Excel mâu thuẫn với chọn giải pháp dự báo kinh doanh tự động ST14",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.3", "7.1"]
    }
  },
  {
    id: "TC024_MECH_NO_CHATBOT_CHANNEL_BUT_CHATBOT_SOL",
    name: "Mâu thuẫn Kênh giao tiếp Cơ khí: Không đăng ký chatbot nhưng chọn Trợ lý ảo/Chatbot ST13",
    description: "Câu 2.5 không có kênh chatbot nhưng chọn giải pháp Trợ lý ảo/chatbot ST13.",
    industry_id: 2,
    difficulty: "Dễ",
    category: "Kênh giao tiếp & Chatbot",
    answers: {
      "1.1": "Công ty Đúc Đồng Mỹ Nghệ Ý Yên",
      "1.2": "Đúc kim loại",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Chỉ dùng phần mềm diệt virus cơ bản"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["ST9", "ST13"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không có kênh chatbot mâu thuẫn với chọn giải pháp chatbot ST13",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.5", "7.1"]
    }
  },
  {
    id: "TC025_MECH_DEPENDENCY_BARCODE_WITHOUT_HANDHELD",
    name: "Vi phạm phụ thuộc Cơ khí: Chọn Quản lý kho mã vạch ST1 nhưng thiếu Thiết bị Handheld ST5",
    description: "Chọn giải pháp Quản lý kho bằng mã vạch (ST1) nhưng không chọn Thiết bị handheld/mobile apps (ST5) làm nền tảng quét.",
    industry_id: 2,
    difficulty: "Dễ",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Nhà máy Cơ khí Kết cấu Thép Đồng Nai",
      "1.2": "Sản xuất kết cấu thép",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có chính sách bảo mật và phân quyền"],
      "2.5": ["Email"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["ST1", "ST9", "ST8"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 1,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "chọn quản lý kho bằng mã vạch ST1 nhưng thiếu thiết bị cầm tay ST5",
      expected_types: ["dependency"],
      expected_affected_questions: ["ST1", "ST5"]
    }
  },
  {
    id: "TC026_MECH_DEPENDENCY_SCALE_STATION_CHAIN",
    name: "Vi phạm phụ thuộc sâu: Chọn Kết nối trạm cân ST4 và Nguồn gốc ST6 nhưng thiếu Kho ST1",
    description: "Chọn ST4 (Kết nối trạm cân) và ST6 (Tra cứu nguồn gốc sản phẩm) - cả hai đều phụ thuộc Quản lý kho ST1, nhưng không chọn ST1 và ST5.",
    industry_id: 2,
    difficulty: "Trung bình",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Xưởng Cán Thép & Gia Công Kim Loại Phú Mỹ",
      "1.2": "Luyện kim, cán kéo kim loại",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["ST4", "ST6", "ST8"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 2,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "kết nối trạm cân và tra cứu nguồn gốc phụ thuộc hệ thống quản lý kho mã vạch ST1",
      expected_types: ["dependency"],
      expected_affected_questions: ["ST4", "ST6", "ST1"]
    }
  },
  {
    id: "TC027_MECH_CHAT_B2B_HEAVY_BEAM_VS_B2C_APP",
    name: "Mâu thuẫn B2B Đấu thầu Dự án cầu đường vs Kênh App đặt hàng bán lẻ B2C",
    description: "Trong chat khẳng định chỉ đúc phôi thép dầm cầu đường nặng vài chục tấn đấu thầu dự án B2B; nhưng form lại khai báo kênh ứng dụng di động riêng và đặt hàng online B2C.",
    industry_id: 2,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Công ty Cổ phần Cơ khí Thép Nam Định",
      "1.2": "Sản xuất sắt thép, kim loại",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có chính sách bảo mật và phân quyền"],
      "2.5": ["Ứng dụng di động riêng"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.1": ["Tăng trải nghiệm khách hàng", "Mở rộng phân khúc thị trường"],
      "5.2": "Cao",
      "7.1": ["ST2", "ST9"]
    },
    chatHistory: [
      { role: "assistant", content: "Chào anh/chị, mô hình bán hàng và đối tượng khách hàng chính của công ty mình là ai ạ?" },
      { role: "user", content: "Nhà máy bên anh chuyên đúc phôi thép dầm cầu đường nặng, chỉ đấu thầu cung cấp cho các tổng thầu xây dựng B2B theo dự án lớn." },
      { role: "assistant", content: "Vậy bên mình có bán lẻ trực tiếp cho khách hàng cá nhân hay người tiêu dùng không ạ?" },
      { role: "user", content: "Không hề em nhé, hàng cồng kềnh vài chục tấn không ai bán lẻ trên mạng hay bán cho khách tiêu dùng cá nhân bao giờ." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "mô hình kinh doanh B2B đấu thầu dự án mâu thuẫn với kênh bán lẻ ứng dụng di động",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.5", "5.1", "7.1"]
    }
  },
  {
    id: "TC028_MECH_CHAT_ZERO_SECURITY_VS_FORM_SOC_MFA",
    name: "Mâu thuẫn Bảo mật: Máy tính xưởng không cài mật khẩu vs Form chọn Bảo mật toàn diện SOC MFA",
    description: "Trong chat nói máy tính xưởng ai vào cũng mở được không có mật khẩu; nhưng form câu 2.4 lại tick 'Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)'.",
    industry_id: 2,
    difficulty: "Khó",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Xưởng Tiện Phay Bào Chính Xác Tiến Đạt",
      "1.2": "Gia công cơ khí chính xác",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)"],
      "2.5": ["Không sử dụng"],
      "3.1": "Biết sơ sơ",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Không",
      "5.2": "Thấp",
      "7.1": ["ST5", "ST1"]
    },
    chatHistory: [
      { role: "assistant", content: "Chính sách bảo mật thông tin và an toàn dữ liệu tại xưởng của mình đang áp dụng như thế nào ạ?" },
      { role: "user", content: "Xưởng anh chỉ có 1 cái máy tính cùi để ngoài bàn, không hề đặt mật khẩu hay khóa máy gì cả để anh em thợ ai cần thì vào xem bản vẽ." },
      { role: "assistant", content: "Bên mình có sử dụng xác thực đa yếu tố MFA hay mã hóa dữ liệu bảo mật không ạ?" },
      { role: "user", content: "Trời ơi mấy cái thuật ngữ MFA hay mã hóa gì đó anh còn chưa nghe bao giờ, máy tính mở phát là lên luôn chứ bảo mật gì đâu." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "máy tính không cài mật khẩu mâu thuẫn với câu 2.4 tick bảo mật toàn diện MFA",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.4"]
    }
  },
  {
    id: "TC029_MECH_VIRTUAL_READINESS_RATING",
    name: "Sẵn sàng ảo trong Cơ khí: Sẵn sàng Rất cao nhưng Nhận thức 'Biết sơ sơ'",
    description: "Câu 5.2 tự đánh giá 'Rất cao' nhưng câu 3.1 nhận thức chỉ 'Biết sơ sơ'.",
    industry_id: 2,
    difficulty: "Dễ",
    category: "Chiến lược & Nhận thức",
    answers: {
      "1.1": "Xưởng Đúc Gang Cầu Long Biên",
      "1.2": "Đúc kim loại",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Biết sơ sơ",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Không",
      "5.2": "Rất cao",
      "7.1": ["ST5"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "sẵn sàng CĐS rất cao nhưng nhận thức chỉ biết sơ sơ",
      expected_types: ["strategy"],
      expected_affected_questions: ["5.2", "3.1"]
    }
  },
  {
    id: "TC030_MECH_CONTRADICTORY_INVESTMENT_BARRIER",
    name: "Đầu tư mâu thuẫn trong Cơ khí: Sẵn sàng đầu tư nhưng rào cản 'Không thấy cần thiết'",
    description: "Câu 4.3 sẵn sàng đầu tư 'Có' nhưng câu 4.1 rào cản là 'Không thấy rõ tính cần thiết'.",
    industry_id: 2,
    difficulty: "Trung bình",
    category: "Chiến lược & Nhận thức",
    answers: {
      "1.1": "Công ty TNHH Kim Khí Tân Á",
      "1.2": "Cơ khí chế tạo",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.1": ["Không thấy rõ tính cần thiết"],
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["ST5", "ST8"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "sẵn sàng đầu tư nhưng rào cản là không thấy cần thiết",
      expected_types: ["strategy"],
      expected_affected_questions: ["4.3", "4.1"]
    }
  },
  {
    id: "TC031_MECH_NEG_LOW_DIGITAL_SKILL_AMBITIOUS_STRATEGY",
    name: "[NEGATIVE] Công nhân kỹ năng số yếu nhưng lãnh đạo có chiến lược 3 năm — KHÔNG MÂU THUẪN",
    description: "Công nhân xưởng cơ khí lớn tuổi kỹ năng máy tính yếu nhưng ban giám đốc đã thông qua chiến lược 3 năm đào tạo chuẩn hóa. Hoàn toàn hợp lý.",
    industry_id: 2,
    difficulty: "Trung bình",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Công ty Cơ khí Khuôn mẫu Tân Phú",
      "1.2": "Sản xuất linh kiện kim loại",
      "1.3": "50–199 người",
      "1.4": "5-10 tỷ",
      "2.1": ["FPT"],
      "2.2": "Thấp",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư",
      "4.1": ["Thiếu kiến thức/kỹ năng"],
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["ST5", "ST1", "ST8"]
    },
    chatHistory: [
      { role: "assistant", content: "Trình độ công nghệ của công nhân tại các xưởng hiện tại như thế nào ạ?" },
      { role: "user", content: "Công nhân cơ khí bên anh hiện tại hầu hết lớn tuổi, kỹ năng tin học còn khá yếu và chưa quen dùng phần mềm." },
      { role: "assistant", content: "Vậy ban lãnh đạo có định hướng thế nào cho giai đoạn tới ạ?" },
      { role: "user", content: "Ban giám đốc đã thông qua chiến lược 3 năm để mở lớp đào tạo tay nghề số và quyết tâm chuẩn hóa lại toàn bộ quy trình kho vận." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "công nhân kỹ năng yếu nhưng lãnh đạo có chiến lược là bình thường",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC032_MECH_NEG_HIGH_REVENUE_EXCEL_LOYALTY",
    name: "[NEGATIVE] Doanh nghiệp cơ khí >10 tỷ nhưng kế toán trung thành dùng Excel — KHÔNG MÂU THUẪN",
    description: "Doanh thu năm đạt gần 15 tỷ nhưng kế toán trưởng 15 năm kinh nghiệm quen dùng bảng tính Excel. Đây là thói quen thực tế phổ biến của SME.",
    industry_id: 2,
    difficulty: "Trung bình",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Công ty TNHH Đúc Kim Loại Hải Phòng",
      "1.2": "Gia công đúc chi tiết cơ khí",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có chính sách bảo mật và phân quyền"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.1": ["Thói quen ngại thay đổi"],
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["ST9", "ST2", "ST10"]
    },
    chatHistory: [
      { role: "assistant", content: "Quy mô doanh thu và hệ thống phần mềm kế toán báo cáo của công ty mình thế nào ạ?" },
      { role: "user", content: "Doanh thu năm rồi bên anh đạt gần 15 tỷ từ các đơn hàng đúc chi tiết máy." },
      { role: "assistant", "content": "Bên mình đang dùng phần mềm ERP chuyên sâu hay hệ thống báo cáo nào ạ?" },
      { role: "user", content: "Kế toán trưởng bên anh làm việc 15 năm quen dùng Excel rồi nên toàn bộ sổ sách thống kê hiện tại vẫn chạy trên các bảng tính Excel." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "doanh nghiệp doanh thu lớn vẫn dùng Excel là hiện tượng bình thường",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC033_MECH_NEG_VIETTEL_CLOUD_ADD_EMAIL",
    name: "[NEGATIVE] Đang dùng Viettel Cloud muốn mua thêm Email doanh nghiệp — KHÔNG MÂU THUẪN",
    description: "Doanh nghiệp cơ khí đã thuê máy chủ Viettel IDC, chọn thêm giải pháp Email doanh nghiệp ST8 để chuẩn hóa tên miền. Hoàn toàn hợp lệ.",
    industry_id: 2,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Công ty TNHH Cơ Khí & Chế Tạo Máy Việt Thắng",
      "1.2": "Chế tạo máy công nghiệp",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["ST8", "ST9"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "đã dùng Viettel Cloud mua thêm Email ST8 là hoàn toàn hợp lý",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC034_MECH_SUPER_HARD_GLOBAL_METAL_MARKET_WITHOUT_WAREHOUSE",
    name: "Mâu thuẫn Siêu khó: Tham gia sàn kim loại quốc tế ST7 nhưng không có quản lý kho & trạm cân",
    description: "Chọn giải pháp Tham gia thị trường kim loại toàn cầu SMM/LME (ST7) nhưng câu 2.2 tick 'Không có' tự động hóa, câu 2.3 là 'Không' phân tích dữ liệu, câu 2.4 'Không có' bảo mật và không chọn Quản lý kho ST1 lẫn Trạm cân ST4.",
    industry_id: 2,
    difficulty: "Siêu khó",
    category: "Mâu thuẫn Đa tầng Phức tạp (Hybrid)",
    answers: {
      "1.1": "Công ty Cổ phần Thương mại Kim loại Màu Viễn Đông",
      "1.2": "Kinh doanh, xuất nhập khẩu kim loại",
      "1.3": "10–49 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Không có",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Biết sơ sơ",
      "3.2": "Chưa có",
      "3.3": "Không có ai",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Thấp",
      "7.1": ["ST7"]
    },
    chatHistory: [
      { role: "assistant", content: "Quy mô doanh thu và hoạt động kinh doanh quốc tế của công ty mình thế nào ạ?" },
      { role: "user", content: "Bên anh chỉ là vựa ve chai phế liệu nhỏ lẻ thu mua đồng nhôm nát vài chục triệu một năm bằng tiền mặt thôi em ơi, hoàn toàn không có doanh thu trên 10 tỷ và không hề buôn bán quốc tế gì cả." },
      { role: "assistant", content: "Dạ vậy bên mình có tham gia sàn giao dịch kim loại quốc tế hay xuất khẩu không ạ?" },
      { role: "user", content: "Không hề có em nhé, bên anh vựa ve chai gia đình thì làm sao mà lên sàn giao dịch quốc tế London được." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "không có hạ tầng số và cân đo thủ công nhưng muốn tham gia sàn kim loại quốc tế LME",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.1", "2.2", "2.3", "7.1"]
    }
  },
  {
    id: "TC035_MECH_SUPER_HARD_NEG_BLACKSMITH_QR_TAG",
    name: "[NEGATIVE] Xưởng rèn dập thủ công gắn mã QR truy xuất thép nhưng không mua ERP — KHÔNG MÂU THUẪN",
    description: "Xưởng rèn dao kéo thủ công 15 người in tem mã QR dán lên sản phẩm để khách quét kiểm tra bảo hành, không duy trì phần mềm ERP cồng kềnh. Hoàn toàn hợp lý cho SME.",
    industry_id: 2,
    difficulty: "Siêu khó",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Làng Nghề Dao Kéo & Cơ Kim Khí Đa Sỹ",
      "1.2": "Sản xuất dụng cụ kim loại cầm tay",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Thấp",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Chỉ dùng phần mềm diệt virus cơ bản"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)", "Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["ST5", "ST1", "ST6", "ST9"]
    },
    chatHistory: [
      { role: "assistant", content: "Xưởng mình đang ứng dụng công nghệ truy xuất nguồn gốc sản phẩm dao kéo như thế nào ạ?" },
      { role: "user", content: "Bên mình dùng máy in tem nhãn nhỏ in mã QR dán lên cán dao để khách hàng quét kiểm tra nguồn gốc thép nhíp xe và bảo hành 12 tháng." },
      { role: "assistant", content: "Bên mình có cần đầu tư hệ thống ERP hay phần mềm kế toán tự động lớn không?" },
      { role: "user", content: "Không em, xưởng rèn làng nghề nhỏ nên chỉ cần truy xuất nguồn gốc để giữ uy tín thôi, không cần mua ERP đắt đỏ." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "ứng dụng mã QR truy xuất nguồn gốc tinh gọn không cần ERP là hoàn toàn hợp lý",
      expected_types: [],
      expected_affected_questions: []
    }
  }
];

console.log(`Đã nạp ${BENCHMARK_100_TEST_CASES.length} Test Cases đầu tiên.`);
