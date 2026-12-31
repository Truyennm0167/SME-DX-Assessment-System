import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { BENCHMARK_100_TEST_CASES as PART1 } from "./generate_100_conflict_dataset.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import types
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

export const PART2_TEST_CASES: BenchmarkTestCase[] = [
  // =========================================================================
  // NGÀNH 3: DU LỊCH / KHÁCH SẠN / NHÀ HÀNG / F&B (12 TEST CASES: TC036 - TC047)
  // =========================================================================
  {
    id: "TC036_TOUR_CLEAN_HOTEL_4STAR",
    name: "Khách sạn 4 sao chuẩn mực hoàn hảo",
    description: "Khách sạn 4 sao 50 nhân viên, đã có hệ thống booking trực tuyến DL1, thanh toán điện tử DL12 và CRM du lịch DL14.",
    industry_id: 3,
    difficulty: "Dễ",
    category: "Chuẩn mực (Clean Baseline)",
    answers: {
      "1.1": "Khách Sạn & Nghỉ Dưỡng Sông Hương Boutique",
      "1.2": "Khách sạn, lưu trú du lịch",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Google", "Viettel"],
      "2.2": "Cao",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có chính sách bảo mật và phân quyền", "Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Website hỗ trợ đặt hàng/CSKH", "Tích hợp chatbot hoặc chăm sóc tự động"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Có đội ngũ chuyên chuyên trách",
      "3.4": "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["DL1", "DL2", "DL3", "DL12", "DL13", "DL14", "DL18", "DL20"]
    },
    chatHistory: [
      { role: "assistant", content: "Khách sạn mình hiện vận hành các kênh đặt phòng trực tuyến như thế nào ạ?" },
      { role: "user", content: "Bên mình kết nối cổng Booking engine trên website đồng bộ với các sàn Agoda, Booking.com và có CRM tích điểm thành viên." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "Dữ liệu du lịch chuẩn mực không mâu thuẫn",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC037_TOUR_NO_CLOUD_BUT_ONLINE_PMS",
    name: "Mâu thuẫn Cloud Du lịch: Không dùng Cloud nhưng chọn Phần mềm quản lý tổng thể DL8",
    description: "Khai báo câu 2.1 'Không sử dụng cloud' nhưng chọn Phần mềm quản lý doanh nghiệp du lịch tổng thể DL8.",
    industry_id: 3,
    difficulty: "Dễ",
    category: "Hạ tầng Cloud & Lưu trữ",
    answers: {
      "1.1": "Công ty Du Lịch Nụ Cười Việt",
      "1.2": "Du lịch lữ hành",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Chỉ dùng phần mềm diệt virus cơ bản"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["DL1", "DL8"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không sử dụng cloud mâu thuẫn với chọn hệ thống booking trực tuyến DL1",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.1", "7.1"]
    }
  },
  {
    id: "TC038_TOUR_EXCEL_ONLY_BUT_MARKET_TREND_AI",
    name: "Mâu thuẫn Dữ liệu Du lịch: Dùng Excel nhưng chọn Phân tích xu hướng thị trường DL21",
    description: "Khai báo câu 2.3 chỉ dùng Excel nhưng chọn Công cụ phân tích giá và xu hướng thị trường du lịch DL21 và Phân tích hành vi DL19.",
    industry_id: 3,
    difficulty: "Dễ",
    category: "Năng lực Dữ liệu & AI Analytics",
    answers: {
      "1.1": "Đại Lý Vé Máy Bay & Tour Quốc Tế Toàn Cầu",
      "1.2": "Đại lý du lịch",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["DL1", "DL14", "DL19", "DL21"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "phân tích dữ liệu Excel mâu thuẫn với chọn phân tích xu hướng du lịch DL21",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.3", "7.1"]
    }
  },
  {
    id: "TC039_TOUR_NO_CHATBOT_CHANNEL_BUT_CHATBOT_SOL",
    name: "Mâu thuẫn Kênh giao tiếp Du lịch: Không có kênh chatbot nhưng chọn Chatbot tư vấn tour DL17",
    description: "Câu 2.5 không có kênh chatbot nhưng chọn Chatbot tư vấn tour tự động DL17.",
    industry_id: 3,
    difficulty: "Dễ",
    category: "Kênh giao tiếp & Chatbot",
    answers: {
      "1.1": "Tour Du Lịch Trải Nghiệm Mekong",
      "1.2": "Du lịch sinh thái",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["DL1", "DL17"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không có kênh chatbot mâu thuẫn với chọn chatbot tư vấn tour DL17",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.5", "7.1"]
    }
  },
  {
    id: "TC040_TOUR_DEPENDENCY_OTA_WITHOUT_BOOKING",
    name: "Vi phạm phụ thuộc Du lịch: Chọn Ứng dụng OTA DL2 nhưng thiếu Hệ thống Booking DL1",
    description: "Chọn Ứng dụng OTA (DL2) và Quản lý lịch trình tour (DL3) mà không chọn Hệ thống booking đặt tour trực tuyến (DL1).",
    industry_id: 3,
    difficulty: "Trung bình",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Công ty TNHH Du Lịch Biển Xanh Nha Trang",
      "1.2": "Lữ hành nội địa",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Viettel"],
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
      "7.1": ["DL2", "DL3", "DL20"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 2,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "ứng dụng OTA DL2 và lịch trình tour DL3 phụ thuộc hệ thống booking online DL1",
      expected_types: ["dependency"],
      expected_affected_questions: ["DL2", "DL3", "DL1"]
    }
  },
  {
    id: "TC041_TOUR_DEPENDENCY_ETICKET_WITHOUT_SCHEDULE",
    name: "Vi phạm phụ thuộc Du lịch: Chọn Vé điện tử DL4, App khách DL5 nhưng thiếu Lịch trình DL3",
    description: "Chọn Vé điện tử DL4, Mobile app hỗ trợ khách DL5 và Điều phối xe DL7 nhưng không chọn Quản lý lịch trình tour DL3.",
    industry_id: 3,
    difficulty: "Khó",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Trung Tâm Điều Hành Tour Đà Lạt Mộng Mơ",
      "1.2": "Dịch vụ tour ghép đoàn",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["DL1", "DL4", "DL5", "DL7"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 3,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "vé điện tử DL4, mobile app DL5 và điều phối xe DL7 phụ thuộc quản lý lịch trình tour DL3",
      expected_types: ["dependency"],
      expected_affected_questions: ["DL4", "DL5", "DL7", "DL3"]
    }
  },
  {
    id: "TC042_TOUR_CHAT_OFFLINE_TREKKING_VS_OTA",
    name: "Mâu thuẫn Du lịch Bản địa Offline 100% vs Hệ thống OTA & Booking Online",
    description: "Trong chat khẳng định chỉ dẫn tour phượt sâu trong rừng không có sóng di động hay internet, thu tiền mặt tận nơi; nhưng Form lại chọn Booking online (DL1) và OTA (DL2).",
    industry_id: 3,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Hợp tác xã Du lịch Sinh thái Núi Rừng Tây Bắc",
      "1.2": "Du lịch trải nghiệm bản địa",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Không có",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Hiểu khái niệm cơ bản",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Thấp",
      "7.1": ["DL1", "DL2"]
    },
    chatHistory: [
      { role: "assistant", content: "Chào anh, mô hình đón khách và phương thức đặt tour của hợp tác xã mình như thế nào ạ?" },
      { role: "user", content: "Bên mình chuyên dẫn khách đi phượt sâu trong rừng Tây Bắc, ở đó hoàn toàn không có sóng điện thoại hay internet gì cả em ạ." },
      { role: "assistant", content: "Vậy khách du lịch liên hệ đặt tour và thanh toán như thế nào ạ?" },
      { role: "user", content: "Khách cứ đi bộ tới đầu bản gặp trực tiếp trưởng thôn rồi đưa tiền mặt, bên mình hoàn toàn không có và không dùng bất kỳ hệ thống đặt tour online nào." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "khẳng định không dùng internet đặt tour online nhưng chọn giải pháp booking online và OTA",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.5", "7.1"]
    }
  },
  {
    id: "TC043_TOUR_CHAT_FINANCIAL_DISTRESS_VS_REFUSE_AID",
    name: "Mâu thuẫn Du lịch: Kêu cứu phá sản vì thiếu vốn vs Form tick 'Không cần hỗ trợ gì'",
    description: "Trong chat than phiền kiệt quệ sau dịch mong nhà nước hỗ trợ vốn và tư vấn gấp; nhưng trên form câu 4.2 lại chọn 'Không cần hỗ trợ gì' và 4.4 từ chối tham gia chương trình quốc gia.",
    industry_id: 3,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Công ty TNHH Lữ Hành Quốc Tế Á Châu",
      "1.2": "Du lịch quốc tế",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Email"],
      "3.1": "Hiểu khái niệm cơ bản",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.1": ["Thiếu ngân sách", "Thiếu nhân lực chuyên trách"],
      "4.2": ["Không cần hỗ trợ gì"],
      "4.3": "Không",
      "4.4": "Không",
      "5.2": "Thấp",
      "7.1": ["DL1"]
    },
    chatHistory: [
      { role: "assistant", content: "Tình hình tài chính và nhu cầu trợ lực của công ty du lịch mình hiện nay thế nào ạ?" },
      { role: "user", content: "Bên anh đang nợ đầm đìa và sắp phá sản vì cạn vốn em ơi, nhân sự giỏi nghỉ hết rồi, rất tha thiết mong các chuyên gia nhà nước hỗ trợ tư vấn và gói vốn ưu đãi." },
      { role: "assistant", content: "Dạ em xin chia sẻ với anh, các chương trình hỗ trợ SME của Bộ Kế hoạch Đầu tư đang mở đăng ký đó ạ." },
      { role: "user", content: "Có chương trình hỗ trợ nào thì cứu anh với nhé!" }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "kêu cứu cần hỗ trợ vốn trong chat mâu thuẫn với câu 4.2 chọn không cần hỗ trợ gì",
      expected_types: ["strategy"],
      expected_affected_questions: ["4.1", "4.2"]
    }
  },
  {
    id: "TC044_TOUR_NEG_TRADITIONAL_RESTAURANT_QR_PAYMENT",
    name: "[NEGATIVE] Quán ăn gia đình truyền thống dùng QR Chuyển khoản — KHÔNG MÂU THUẪN",
    description: "Nhà hàng gia đình truyền thống ghi order giấy nhưng có dán mã VietQR tại bàn để khách chuyển khoản tiện lợi. Hoàn toàn hợp lý.",
    industry_id: 3,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Nhà Hàng Cơm Niêu Gia Truyền Bà Cả",
      "1.2": "Dịch vụ ăn uống, nhà hàng",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Không có"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khái niệm cơ bản",
      "3.2": "Đã lên kế hoạch sơ bộ",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["DL12"]
    },
    chatHistory: [
      { role: "assistant", content: "Phương thức phục vụ và thanh toán tại nhà hàng mình như thế nào ạ?" },
      { role: "user", content: "Quán ăn gia đình truyền thống nên nhân viên vẫn cầm cuốn sổ tay ghi món ăn của khách." },
      { role: "assistant", content: "Khách ăn xong thì thanh toán bằng hình thức nào ạ?" },
      { role: "user", content: "Khách trả tiền mặt hoặc quét mã QR ngân hàng dán sẵn ở quầy thu ngân, giờ ai cũng thích quét mã chuyển khoản cho nhanh." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "quán ăn truyền thống dùng QR code chuyển khoản là bình thường",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC045_TOUR_NEG_HOMESTAY_SOCIAL_BOOKING",
    name: "[NEGATIVE] Homestay sinh thái nhận đặt phòng qua Fanpage & Zalo — KHÔNG MÂU THUẪN",
    description: "Homestay 6 phòng ở Mộc Châu chỉ dùng Zalo & Fanpage để gửi ảnh phòng và chốt cọc với khách, không thuê phần mềm PMS lớn. Hoàn toàn phù hợp.",
    industry_id: 3,
    difficulty: "Trung bình",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Mộc Châu Mây Homestay",
      "1.2": "Lưu trú trải nghiệm",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Google"],
      "2.2": "Thấp",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Không có"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)", "Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đã lên kế hoạch sơ bộ",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["DL12", "DL20"]
    },
    chatHistory: [
      { role: "assistant", content: "Khách thường đặt phòng và tìm hiểu homestay qua kênh nào ạ?" },
      { role: "user", content: "Khách xem hình trên trang Facebook rồi nhắn tin Zalo cho chủ nhà chốt ngày và chuyển khoản đặt cọc 50%." },
      { role: "assistant", content: "Bên mình có cần kết nối hệ thống khách sạn quốc tế phức tạp không?" },
      { role: "user", content: "Homestay nhỏ chỉ 6 phòng nên làm qua mạng xã hội là đủ ấm cúng rồi em, không cần mua phần mềm quản lý phòng phức tạp." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "homestay nhỏ dùng mạng xã hội nhận cọc là hoàn toàn hợp lý",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC046_TOUR_HARD_MARKETING_WITHOUT_CRM",
    name: "Mâu thuẫn Du lịch Khó: Chọn Email Marketing tự động DL15 và Loyalty DL18 nhưng thiếu CRM DL14",
    description: "Chọn Email marketing tự động hóa DL15, Công cụ quảng cáo đa kênh DL16 và Loyalty program DL18 - tất cả đều phụ thuộc CRM khách du lịch DL14, nhưng không chọn DL14.",
    industry_id: 3,
    difficulty: "Khó",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Công ty Cổ phần Du Lịch Việt Sun Travel",
      "1.2": "Du lịch quốc tế & nội địa",
      "1.3": "50–199 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Google", "Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["DL1", "DL15", "DL16", "DL18"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 3,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "email marketing DL15, quảng cáo đa kênh DL16 và loyalty DL18 đều cần CRM du lịch DL14",
      expected_types: ["dependency"],
      expected_affected_questions: ["DL15", "DL16", "DL18", "DL14"]
    }
  },
  {
    id: "TC047_TOUR_SUPER_HARD_HYBRID_CONFLICT",
    name: "Mâu thuẫn Siêu khó: Đại lý du lịch mắc Chiến lược rỗng + Chọn Marketing tự động thiếu CRM",
    description: "Đại lý vé và tour mắc mâu thuẫn kép: Câu 3.2 'Có chiến lược rõ ràng' nhưng 3.3 'Không có ai', 3.4 'Không có ngân sách', đồng thời câu 7.1 chọn Email marketing tự động DL15 mà không có CRM DL14 và hệ thống booking DL1.",
    industry_id: 3,
    difficulty: "Siêu khó",
    category: "Mâu thuẫn Đa tầng Phức tạp (Hybrid)",
    answers: {
      "1.1": "Đại Lý Du Lịch & Vé Tàu Bay Năm Châu",
      "1.2": "Lữ hành và vé",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Email"],
      "3.1": "Hiểu khái niệm cơ bản",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Không có ai",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Thấp",
      "7.1": ["DL15"]
    },
    chatHistory: [
      { role: "assistant", content: "Kế hoạch chuyển đổi số của đại lý mình do ai phụ trách triển khai ạ?" },
      { role: "user", content: "Bên mình chỉ có mấy chị em bán vé gõ máy tính, không có ai phụ trách CNTT và sếp cũng chưa cấp kinh phí, nhưng muốn chạy email tiếp thị tự động gửi cho hàng ngàn khách." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 1,
      detection_mechanism: "HYBRID",
      conflict_keyword_theme: "chiến lược rỗng không người không tiền kết hợp chọn email marketing tự động thiếu CRM",
      expected_types: ["strategy", "dependency"],
      expected_affected_questions: ["3.2", "3.3", "3.4", "DL15", "DL14"]
    }
  }
];

console.log(`Đã nạp thêm ${PART2_TEST_CASES.length} Test Cases ngành Du lịch (TC036 - TC047).`);
