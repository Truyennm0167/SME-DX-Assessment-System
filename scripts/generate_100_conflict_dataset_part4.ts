import { BenchmarkTestCase } from "./generate_100_conflict_dataset.js";

export const PART4_TEST_CASES: BenchmarkTestCase[] = [
  // =========================================================================
  // NGÀNH 6: VỆ SINH MÔI TRƯỜNG / XỬ LÝ CHẤT THẢI / TÁI CHẾ (10 TEST CASES: TC070 - TC079)
  // =========================================================================
  {
    id: "TC070_ENV_CLEAN_ADVANCED",
    name: "Công ty Môi trường đô thị chuẩn mực",
    description: "Công ty vệ sinh môi trường 70 nhân sự, điều phối xe thu gom MT1, giám sát camera MT4 và email doanh nghiệp MT11.",
    industry_id: 6,
    difficulty: "Dễ",
    category: "Chuẩn mực (Clean Baseline)",
    answers: {
      "1.1": "Công ty Cổ phần Môi Trường Đô Thị Xanh Việt",
      "1.2": "Thu gom, xử lý và tái chế chất thải",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Viettel", "Google"],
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
      "7.1": ["MT13", "MT1", "MT4", "MT11", "MT12"]
    },
    chatHistory: [
      { role: "assistant", content: "Quy trình điều phối các đội xe ép rác của công ty hiện tại như thế nào ạ?" },
      { role: "user", content: "Trung tâm điều hành theo dõi định vị GPS của từng xe ép rác trên bản đồ số, tối ưu tuyến đường gom rác theo lịch hẹn của khách trên ứng dụng." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "Dữ liệu môi trường đô thị chuẩn mực không mâu thuẫn",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC071_ENV_NO_CLOUD_BUT_EMAIL_CORP",
    name: "Mâu thuẫn Cloud Môi trường: Không dùng Cloud nhưng chọn Email doanh nghiệp MT11",
    description: "Khai báo câu 2.1 'Không sử dụng cloud' nhưng câu 7.1 chọn Email doanh nghiệp MT11.",
    industry_id: 6,
    difficulty: "Dễ",
    category: "Hạ tầng Cloud & Lưu trữ",
    answers: {
      "1.1": "Hợp Tác Xã Vệ Sinh Môi Trường An Bình",
      "1.2": "Thu gom rác sinh hoạt",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["MT13", "MT11"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không sử dụng cloud mâu thuẫn với chọn email doanh nghiệp MT11",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.1", "7.1"]
    }
  },
  {
    id: "TC072_ENV_NO_AUTOMATION_BUT_ROBOT_DRONE",
    name: "Mâu thuẫn Tự động hóa Môi trường: Không có tự động hóa nhưng chọn Robot & Drone MT8/MT9",
    description: "Câu 2.2 tick 'Không có' mức độ tự động hóa nhưng câu 7.1 chọn Giải pháp robot/quét dọn tự động MT8 và Thiết bị Drone bay giám sát MT9.",
    industry_id: 6,
    difficulty: "Trung bình",
    category: "An toàn thông tin & Công nghệ cao",
    answers: {
      "1.1": "Công ty TNHH Dịch Vụ Vệ Sinh Nhà Xưởng Sạch Mới",
      "1.2": "Vệ sinh công nghiệp",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Không có",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["MT13", "MT8", "MT9"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 1,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "robot quét dọn MT8 phụ thuộc hệ thống tự động hóa thu gom MT5",
      expected_types: ["dependency"],
      expected_affected_questions: ["MT8", "MT5"]
    }
  },
  {
    id: "TC073_ENV_DEPENDENCY_AUTO_SORTING_WITHOUT_DISPATCH",
    name: "Vi phạm phụ thuộc Môi trường: Chọn Tự động hóa thu gom MT5 nhưng thiếu Điều phối xe MT1",
    description: "Chọn Giải pháp tự động hóa thu gom, phân loại, tái chế rác MT5 nhưng không chọn Phần mềm điều phối xe thu gom chất thải MT1.",
    industry_id: 6,
    difficulty: "Trung bình",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Nhà Máy Xử Lý & Tái Chế Rác Thải Miền Đông",
      "1.2": "Tái chế rác thải",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["MT13", "MT5", "MT11"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 1,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "tự động hóa thu gom phân loại MT5 phụ thuộc phần mềm điều phối xe MT1",
      expected_types: ["dependency"],
      expected_affected_questions: ["MT5", "MT1"]
    }
  },
  {
    id: "TC074_ENV_CHAT_MANUAL_CARTS_VS_DRONE_BLOCKCHAIN",
    name: "Mâu thuẫn Xe thu gom rác đẩy tay thô sơ vs Giám sát Drone & Blockchain",
    description: "Trong chat nói rõ chỉ có tổ thu gom rác bằng xe tôn đẩy tay thô sơ trong ngõ hẻm; nhưng form lại chọn giải pháp Drone bay không người lái MT9 và Blockchain truy xuất hành trình MT10.",
    industry_id: 6,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Đội Dịch Vụ Vệ Sinh Môi Trường Ngõ Xanh",
      "1.2": "Thu gom rác sinh hoạt dân cư",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Không có",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Biết sơ sơ",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Thấp",
      "7.1": ["MT9", "MT10"]
    },
    chatHistory: [
      { role: "assistant", content: "Phương tiện và công nghệ thu gom rác hiện tại của đội mình như thế nào ạ?" },
      { role: "user", content: "Bên chú chỉ là đội lao động phổ thông dùng 3 chiếc xe thùng tôn đẩy bằng tay gom rác lặt vặt ở các con hẻm nhỏ thôi." },
      { role: "assistant", content: "Đội mình có sử dụng xe tải chuyên dụng hay thiết bị giám sát định vị nào không ạ?" },
      { role: "user", content: "Không cháu ơi, lao động chân tay đi bộ đẩy xe gom từng nhà thì làm gì có thiết bị công nghệ hay máy móc bay lượn nào." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "lao động đẩy xe rác thô sơ mâu thuẫn với việc chọn Drone giám sát và công nghệ Blockchain",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.2", "7.1"]
    }
  },
  {
    id: "TC075_ENV_CHAT_NO_PROTECTION_VS_FORM_FULL_SECURITY",
    name: "Mâu thuẫn Công nhân không có bảo hộ vs Form chọn Bảo mật toàn diện & Kiểm định môi trường",
    description: "Trong chat nói xưởng phế liệu không có thiết bị đo lường gì, thợ ngửi khói độc bằng mũi; nhưng trên Form lại tick Bảo mật toàn diện MFA/SOC câu 2.4 và chọn Phần mềm kiểm định MT3.",
    industry_id: 6,
    difficulty: "Khó",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Cơ Sở Tái Chế Nhựa & Phế Liệu Bình Chánh",
      "1.2": "Tái chế nhựa",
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
      "7.1": ["MT3"]
    },
    chatHistory: [
      { role: "assistant", content: "Cơ sở mình kiểm tra nồng độ khí thải và an toàn lao động bằng thiết bị nào ạ?" },
      { role: "user", content: "Lò nấu nhựa thủ công ngoài bãi đất, không có máy móc kiểm định hay cảm biến đo đạc gì đâu em, thợ ngửi thấy khói khét thì đeo thêm khẩu trang vải thôi." },
      { role: "assistant", content: "Cơ sở có áp dụng tiêu chuẩn bảo mật hệ thống hay phần mềm kiểm định số hóa không ạ?" },
      { role: "user", content: "Làm gì có máy tính hay phần mềm bảo mật nào em ơi." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "lò thủ công không có máy đo mâu thuẫn với câu 2.4 tick bảo mật toàn diện",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.4"]
    }
  },
  {
    id: "TC076_ENV_NEG_GPS_GARBAGE_TRUCKS",
    name: "[NEGATIVE] Hợp tác xã rác gắn định vị GPS trên 3 xe ép rác chuyên dụng — KHÔNG MÂU THUẪN",
    description: "Hợp tác xã 20 người trang bị định vị GPS Viettel trên 3 xe ép rác để giám sát lộ trình, tự chấm mức độ số hóa Trung bình. Hoàn toàn phù hợp.",
    industry_id: 6,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Hợp Tác Xã Vệ Sinh Môi Trường Đô Thị Quận 12",
      "1.2": "Dịch vụ thu gom rác sinh hoạt",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Viettel"],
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
      "7.1": ["MT13", "MT1", "MT11"]
    },
    chatHistory: [
      { role: "assistant", content: "Đội xe của hợp tác xã mình giám sát lộ trình gom rác như thế nào ạ?" },
      { role: "user", content: "3 chiếc xe ép rác bên anh đều gắn thiết bị định vị hộp đen GPS của Viettel, văn phòng xem xe đang chạy ở tuyến đường nào trên máy tính." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "xe rác gắn GPS theo dõi là giải pháp thực tế chuẩn mực",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC077_ENV_NEG_PLASTIC_RECYCLING_EXCEL_LOG",
    name: "[NEGATIVE] Xưởng tái chế nhựa theo dõi khối lượng nhập xuất bằng Excel — KHÔNG MÂU THUẪN",
    description: "Xưởng tái chế hạt nhựa doanh thu 8 tỷ dùng bảng Excel lưu số cân phế liệu mỗi chuyến xe tải. Đây là phương thức thực tế hợp lý của SME.",
    industry_id: 6,
    difficulty: "Trung bình",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Xưởng Hạt Nhựa Tái Sinh Thuận Phát",
      "1.2": "Tái chế hạt nhựa công nghiệp",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["MT11"]
    },
    chatHistory: [
      { role: "assistant", content: "Quy trình ghi nhận khối lượng phế liệu nhập kho và hạt nhựa xuất xưởng ra sao ạ?" },
      { role: "user", content: "Kế toán kho bên anh dùng cân bàn điện tử đọc số rồi nhập trực tiếp vào file Excel theo dõi khối lượng xuất nhập hàng ngày." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "dùng Excel ghi nhận cân phế liệu là hoàn toàn hợp lý",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC078_ENV_HARD_BLOCKCHAIN_TRACKING_WITHOUT_DISPATCH",
    name: "Mâu thuẫn Môi trường Khó: Chọn Blockchain MT10 nhưng thiếu Điều phối xe MT1 và App đặt lịch MT13",
    description: "Chọn Theo dõi hành trình chất thải bằng Blockchain MT10 mà không chọn Phần mềm điều phối xe MT1 và Ứng dụng đặt dịch vụ MT13.",
    industry_id: 6,
    difficulty: "Khó",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Công ty Xử Lý Chất Thải Y Tế An Toàn",
      "1.2": "Xử lý rác thải y tế nguy hại",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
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
      "7.1": ["MT10", "MT11"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 1,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "theo dõi bằng blockchain MT10 phụ thuộc hệ thống điều phối xe MT1",
      expected_types: ["dependency"],
      expected_affected_questions: ["MT10", "MT1"]
    }
  },
  {
    id: "TC079_ENV_SUPER_HARD_BROOM_MANUAL_VS_SMART_ROBOT",
    name: "Mâu thuẫn Siêu khó Môi trường: Quét dọn chổi tre thủ công vs Chọn Robot tự động MT8 & Smart Toilet MT6 thiếu hạ tầng",
    description: "Doanh nghiệp vệ sinh công nghiệp: Chat nói công nhân cầm chổi tre quét đường gom rác thủ công; Form tự chấm Sẵn sàng Rất cao nhưng nhận thức Không biết, đồng thời chọn Robot MT8 và Nhà vệ sinh thông minh MT6 không có hạ tầng phụ trợ.",
    industry_id: 6,
    difficulty: "Siêu khó",
    category: "Mâu thuẫn Đa tầng Phức tạp (Hybrid)",
    answers: {
      "1.1": "Công ty Cổ phần Dịch Vụ Môi Trường Sạch Đẹp Xanh",
      "1.2": "Dịch vụ vệ sinh công cộng",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Không có",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Không biết",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Rất cao",
      "7.1": ["MT6", "MT8"]
    },
    chatHistory: [
      { role: "assistant", content: "Công ty mình đang sử dụng máy móc hay phương tiện cơ giới nào để vệ sinh đường phố ạ?" },
      { role: "user", content: "Bên anh chỉ phát chổi tre và xẻng hốt rác cho công nhân đi bộ quét lề đường thôi em ơi, hoàn toàn chưa có robot hay máy hút bụi công nghiệp nào cả." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 1,
      detection_mechanism: "HYBRID",
      conflict_keyword_theme: "quét dọn chổi tre thủ công mâu thuẫn với sẵn sàng rất cao nhận thức không biết và chọn robot MT8 thiếu MT5",
      expected_types: ["strategy", "dependency"],
      expected_affected_questions: ["5.2", "3.1", "MT8", "MT5"]
    }
  },

  // =========================================================================
  // NGÀNH 7: VẬN TẢI / KHO BÃI / LOGISTICS / NHÀ XE (11 TEST CASES: TC080 - TC090)
  // =========================================================================
  {
    id: "TC080_LOGISTICS_CLEAN_ADVANCED",
    name: "Công ty Logistics Bắc Nam chuẩn mực",
    description: "Công ty vận tải hàng hóa 80 xe tải, phần mềm quản lý nội bộ VT6, tổng đài tự động VT7 và website theo dõi đơn VT12.",
    industry_id: 7,
    difficulty: "Dễ",
    category: "Chuẩn mực (Clean Baseline)",
    answers: {
      "1.1": "Công ty Cổ phần Vận Tải & Logistics Toàn Cầu Express",
      "1.2": "Vận tải hàng hóa đường bộ",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Viettel", "Google"],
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
      "7.1": ["VT12", "VT4", "VT1", "VT2", "VT3", "VT5", "VT6", "VT7", "VT8", "VT9", "VT10", "VT11"]
    },
    chatHistory: [
      { role: "assistant", content: "Hệ thống bán vé và điều phối xe chở hàng của công ty hiện tại như thế nào ạ?" },
      { role: "user", content: "Bên mình quản lý toàn diện từ khâu khách đặt chỗ online, phát hành vé điện tử, điều lệnh qua app tài xế và gửi SMS định danh thông báo lịch xe chạy." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "Dữ liệu logistics chuẩn mực không mâu thuẫn",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC081_LOGISTICS_NO_CLOUD_BUT_ONLINE_ERP",
    name: "Mâu thuẫn Cloud Vận tải: Không dùng Cloud nhưng chọn Quản lý nội bộ VT6 & Email VT10",
    description: "Khai báo câu 2.1 'Không sử dụng cloud' nhưng câu 7.1 chọn Phần mềm quản lý nội bộ VT6 và Email thương hiệu VT10.",
    industry_id: 7,
    difficulty: "Dễ",
    category: "Hạ tầng Cloud & Lưu trữ",
    answers: {
      "1.1": "Nhà Xe Vận Tải Tuyến Tây Nguyên",
      "1.2": "Vận tải hành khách",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Không có"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["VT6", "VT10"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không sử dụng cloud mâu thuẫn với chọn email thương hiệu VT10",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.1", "7.1"]
    }
  },
  {
    id: "TC082_LOGISTICS_DEPENDENCY_DRIVER_APP_WITHOUT_TICKET_SOFTWARE",
    name: "Vi phạm phụ thuộc Vận tải: Chọn Vé điện tử VT3, App tài xế VT5 nhưng thiếu Bán vé VT1",
    description: "Chọn Vé điện tử/hợp đồng điện tử VT3, Ứng dụng dành cho tài xế VT5 và Thanh toán online VT8 nhưng không chọn Phần mềm quản lý bán vé VT1.",
    industry_id: 7,
    difficulty: "Khó",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Công ty TNHH Vận Tải Hùng Cường",
      "1.2": "Vận tải hành khách chất lượng cao",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Viettel"],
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
      "7.1": ["VT12", "VT4", "VT3", "VT5", "VT8"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 3,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "vé điện tử VT3, app tài xế VT5 và thanh toán VT8 phụ thuộc phần mềm bán vé VT1",
      expected_types: ["dependency"],
      expected_affected_questions: ["VT3", "VT5", "VT8", "VT1"]
    }
  },
  {
    id: "TC083_LOGISTICS_DEPENDENCY_BOOKING_APP_WITHOUT_WEBSITE",
    name: "Vi phạm phụ thuộc Vận tải: Chọn App đặt vé VT4 nhưng thiếu Website VT12",
    description: "Chọn Ứng dụng đặt vé/đặt hàng hóa VT4 mà không chọn Website bán vé/giới thiệu dịch vụ VT12.",
    industry_id: 7,
    difficulty: "Trung bình",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Hãng Xe Khách Thành Bưởi Quê Tôi",
      "1.2": "Vận tải hành khách liên tỉnh",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["VT4", "VT1"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 1,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "ứng dụng đặt vé VT4 phụ thuộc website bán vé VT12",
      expected_types: ["dependency"],
      expected_affected_questions: ["VT4", "VT12"]
    }
  },
  {
    id: "TC084_LOGISTICS_CHAT_BRICK_PHONE_VS_DRIVER_APP",
    name: "Mâu thuẫn Tài xế già dùng điện thoại bàn phím cục gạch vs Chọn App tài xế & Hợp đồng điện tử",
    description: "Trong chat nói tất cả tài xế là người già không biết dùng smartphone, chỉ xài điện thoại phím bấm Nokia nghe gọi; nhưng trên Form lại chọn giải pháp App điều phối tài xế VT5 và Vé điện tử VT3.",
    industry_id: 7,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Nhà Xe Khách Liên Tỉnh Đức Thắng",
      "1.2": "Vận tải hành khách tuyến cố định",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Hiểu khái niệm cơ bản",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Thấp",
      "7.1": ["VT3", "VT5"]
    },
    chatHistory: [
      { role: "assistant", content: "Đội ngũ bác tài của nhà xe mình sử dụng thiết bị di động gì khi chạy tuyến đường dài ạ?" },
      { role: "user", content: "Mấy bác tài bên anh toàn 50-60 tuổi, chỉ dùng điện thoại Nokia đập đá bàn phím bấm số để nghe gọi thôi em." },
      { role: "assistant", content: "Các bác tài có cài ứng dụng điện thoại thông minh để nhận lệnh chở khách không ạ?" },
      { role: "user", content: "Tuyệt đối không ai dùng smartphone hay cài app gì cả em ơi, có khách thì văn phòng bến gọi điện thoại trực tiếp thôi." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "tài xế chỉ dùng điện thoại bàn phím cục gạch mâu thuẫn với ứng dụng mobile điều phối tài xế",
      expected_types: ["strategy"],
      expected_affected_questions: ["5.1", "7.1"]
    }
  },
  {
    id: "TC085_LOGISTICS_CHAT_ZERO_BUDGET_VS_ROI_INVESTMENT_PLAN",
    name: "Mâu thuẫn Ban giám đốc cấm tuyệt đối chi tiền CNTT vs Form tick Kế hoạch đầu tư rõ ràng ROI",
    description: "Trong chat giám đốc khẳng định cắt toàn bộ 100% ngân sách CNTT về 0 đồng; nhưng câu 3.4 trên form lại tick 'Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư'.",
    industry_id: 7,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Hợp Tác Xã Vận Tải Xe Buýt Miền Đông",
      "1.2": "Vận tải hành khách công cộng",
      "1.3": "50–199 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư",
      "4.1": ["Thiếu ngân sách"],
      "4.3": "Không",
      "5.2": "Thấp",
      "7.1": []
    },
    chatHistory: [
      { role: "assistant", content: "Kế hoạch phân bổ ngân sách dành cho chuyển đổi số của ban quản trị hợp tác xã trong năm nay như thế nào ạ?" },
      { role: "user", content: "Năm nay giá xăng dầu tăng cao nên Hội đồng quản trị đã ra quyết định cắt giảm toàn bộ 100% ngân sách chi cho công nghệ phần mềm." },
      { role: "assistant", content: "Vậy hiện tại bên mình có kế hoạch tài chính hay quỹ dự phòng nào cho CNTT không ạ?" },
      { role: "user", content: "Không có một đồng nào hết em ơi, giám đốc cấm tuyệt đối việc giải ngân cho các dự án phần mềm mới." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "khẳng định cắt 100% ngân sách công nghệ mâu thuẫn với câu 3.4 chọn có kế hoạch đầu tư rõ ràng hoàn vốn",
      expected_types: ["strategy"],
      expected_affected_questions: ["3.4", "4.1"]
    }
  },
  {
    id: "TC086_LOGISTICS_NEG_OUTSOURCING_SOFTWARE_NO_INTERNAL_IT",
    name: "[NEGATIVE] Nhà xe thuê đối tác ngoài làm web/app bán vé nên câu 3.3 tick 'Chủ DN tự làm' — KHÔNG MÂU THUẪN",
    description: "Nhà xe thuê công ty phần mềm ngoài xây dựng website và app bán vé trọn gói, nội bộ không nuôi kỹ sư CNTT. Hoàn toàn hợp lý.",
    industry_id: 7,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Công ty TNHH Vận Tải Hành Khách Hoàng Long Travel",
      "1.2": "Vận tải hành khách chất lượng cao",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Website hỗ trợ đặt hàng/CSKH", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["VT12", "VT8", "VT1"]
    },
    chatHistory: [
      { role: "assistant", content: "Hệ thống website đặt vé trực tuyến của nhà xe mình do ai xây dựng và quản trị ạ?" },
      { role: "user", content: "Bên anh thuê trọn gói một công ty phần mềm tại TP.HCM lập trình và bảo trì định kỳ cho website." },
      { role: "assistant", content: "Nội bộ công ty mình có đội ngũ lập trình viên hay phòng IT riêng không ạ?" },
      { role: "user", content: "Không em, anh là giám đốc trực tiếp làm việc nghiệm thu với bên đối tác gia công phần mềm chứ bên anh không nuôi đội IT nội bộ." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "thuê ngoài đối tác công nghệ nên không có phòng IT nội bộ là hoàn toàn hợp lý",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC087_LOGISTICS_NEG_BASIC_GPS_AND_ZALO_GROUP",
    name: "[NEGATIVE] Đội xe tải 15 chiếc dùng GPS Viettel và nhóm chat Zalo điều độ — KHÔNG MÂU THUẪN",
    description: "Đội xe tải 15 chiếc gắn thiết bị định vị GPS Viettel và tài xế báo cáo chuyến đi qua nhóm chat Zalo. Đây là phương thức thực tế chuẩn xác của doanh nghiệp vận tải.",
    industry_id: 7,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Công Ty Vận Tải Hàng Hóa Bắc Nam An Toàn",
      "1.2": "Vận tải hàng hóa đường bộ",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có chính sách bảo mật và phân quyền"],
      "2.5": ["Mạng xã hội (Facebook, Instagram...)", "Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["VT6", "VT11"]
    },
    chatHistory: [
      { role: "assistant", content: "Quy trình điều phối và theo dõi hành trình xe tải chở hàng của công ty diễn ra như thế nào ạ?" },
      { role: "user", content: "15 đầu xe tải bên anh đều gắn thiết bị định vị GPS của Viettel để giám sát tọa độ trên bản đồ." },
      { role: "assistant", content: "Các tài xế báo cáo tình trạng giao hàng cho điều độ qua kênh nào ạ?" },
      { role: "user", content: "Tài xế chụp hình biên bản giao nhận gửi vào nhóm Zalo chung của công ty để kế toán nắm tiến độ." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "theo dõi định vị GPS kết hợp nhóm Zalo trao đổi chuyến đi là phương thức thực tế chuẩn xác",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC088_LOGISTICS_NEG_SMS_BRANDNAME_NOTIFICATIONS",
    name: "[NEGATIVE] Nhà xe dùng tin nhắn SMS Brandname thông báo giờ xe chạy — KHÔNG MÂU THUẪN",
    description: "Nhà xe đăng ký dịch vụ SMS Brandname VT9 để tự động gửi tin nhắn giờ khởi hành và biển số xe cho hành khách. Hoàn toàn chuẩn mực.",
    industry_id: 7,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Hãng Xe Khách Cao Cấp Phương Trang Tuyến Nam Định",
      "1.2": "Vận tải hành khách liên tỉnh",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Website hỗ trợ đặt hàng/CSKH", "Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["VT1", "VT9", "VT12"]
    },
    chatHistory: [
      { role: "assistant", content: "Nhà xe mình thông báo giờ xuất bến và vị trí đón khách cho hành khách bằng cách nào ạ?" },
      { role: "user", content: "Hệ thống tự động bắn tin nhắn SMS thương hiệu mang tên nhà xe đến điện thoại khách hàng trước 1 tiếng khi xe chạy." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "dùng SMS Brandname thông báo khách là giải pháp thực tế chuẩn mực",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC089_LOGISTICS_HARD_AUTO_SWITCHBOARD_NO_COMMUNICATION",
    name: "Mâu thuẫn Vận tải Khó: Chọn Tổng đài số hóa VT7 nhưng không đăng ký kênh giao tiếp nào",
    description: "Câu 2.5 tick 'Không sử dụng' kênh giao tiếp nào nhưng câu 7.1 chọn Tổng đài liên lạc tự động / số hóa VT7 mà không có phần mềm quản lý nội bộ VT6.",
    industry_id: 7,
    difficulty: "Khó",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Hợp Tác Xã Taxi Vùng Cao Sapa",
      "1.2": "Dịch vụ taxi",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang cân nhắc",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có nhưng không rõ ràng",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["VT7"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 1,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "tổng đài tự động VT7 phụ thuộc phần mềm quản lý nội bộ VT6",
      expected_types: ["dependency"],
      expected_affected_questions: ["VT7", "VT6"]
    }
  },
  {
    id: "TC090_LOGISTICS_SUPER_HARD_MANUAL_CHALK_VS_APP",
    name: "Mâu thuẫn Siêu khó: Bốc xếp cửu vạn ghi phấn bao bì vs Tự nhận 'Hoàn toàn số hóa' & Chọn App nhà xe thiếu Bán vé",
    description: "Trong chat khẳng định bốc xếp nông sản bằng cửu vạn ghi phấn lên bao tải; Form câu 2.6 tự chấm 'Hoàn toàn số hóa' và câu 7.1 chọn App khách hàng VT13 mà không có hệ thống bán vé VT1 lẫn thanh toán online VT8.",
    industry_id: 7,
    difficulty: "Siêu khó",
    category: "Mâu thuẫn Đa tầng Phức tạp (Hybrid)",
    answers: {
      "1.1": "Tổng Kho Bốc Xếp & Vận Tải Hàng Rời Cảng Quy Nhơn",
      "1.2": "Bốc xếp, kho bãi hàng rời",
      "1.3": "50–199 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Không có",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "2.6": "Hoàn toàn số hóa",
      "3.1": "Biết sơ sơ",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Rất cao",
      "7.1": ["VT13"]
    },
    chatHistory: [
      { role: "assistant", content: "Quy trình kiểm đếm và phân loại hàng bao rời tại bãi kho cảng của mình ra sao ạ?" },
      { role: "user", content: "Toàn bộ bốc vác bằng cửu vạn thủ công, anh em cầm viên phấn gạch lên bao tải để đếm số lượng rồi thủ kho ghi vào cuốn sổ còng giấy thôi em." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 2,
      soft_conflicts_count: 1,
      detection_mechanism: "HYBRID",
      conflict_keyword_theme: "bốc xếp cửu vạn ghi phấn mâu thuẫn tự nhận hoàn toàn số hóa 2.6 và chọn app VT13 thiếu bán vé VT1",
      expected_types: ["strategy", "dependency"],
      expected_affected_questions: ["2.6", "5.2", "3.1", "VT13", "VT1"]
    }
  },

  // =========================================================================
  // NGÀNH 8: GIÁO DỤC / ĐÀO TẠO / TRUNG TÂM / TRƯỜNG HỌC (10 TEST CASES: TC091 - TC100)
  // =========================================================================
  {
    id: "TC091_EDU_CLEAN_ADVANCED",
    name: "Tổ hợp Đào tạo & EdTech chuẩn mực hoàn hảo",
    description: "Học viện đào tạo trực tuyến 50 nhân sự, đã có LMS GD1, phòng học ảo GD2, app mobile GD3 và AI chấm bài GD5.",
    industry_id: 8,
    difficulty: "Dễ",
    category: "Chuẩn mực (Clean Baseline)",
    answers: {
      "1.1": "Học Viện Công Nghệ & Đào Tạo Trực Tuyến TopClass",
      "1.2": "Giáo dục, đào tạo kỹ năng số",
      "1.3": "50–199 người",
      "1.4": "Trên 10 tỷ",
      "2.1": ["Google", "Amazon"],
      "2.2": "Cao",
      "2.3": "Có, sử dụng phân tích nâng cao (AI, ML)",
      "2.4": ["Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)"],
      "2.5": ["Email", "Website hỗ trợ đặt hàng/CSKH", "Tích hợp chatbot hoặc chăm sóc tự động"],
      "3.1": "Hiểu rõ và chủ động áp dụng",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Có đội ngũ chuyên chuyên trách",
      "3.4": "Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư",
      "4.3": "Có",
      "5.2": "Cao",
      "7.1": ["GD7", "GD1", "GD2", "GD3", "GD4", "GD5", "GD8", "GD10"]
    },
    chatHistory: [
      { role: "assistant", content: "Học viên tại trung tâm học tập và làm bài thi trực tuyến qua hệ thống nào ạ?" },
      { role: "user", content: "Học viên học qua nền tảng LMS trên app mobile và web, làm bài trắc nghiệm và tự luận có AI tự động chấm điểm và phân tích điểm yếu." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "Dữ liệu edtech giáo dục chuẩn mực không mâu thuẫn",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC092_EDU_NO_CLOUD_BUT_LMS_MOODLE",
    name: "Mâu thuẫn Cloud Giáo dục: Không dùng Cloud nhưng chọn Nền tảng LMS GD1",
    description: "Khai báo câu 2.1 'Không sử dụng cloud' nhưng câu 7.1 chọn Nền tảng học tập trực tuyến LMS GD1.",
    industry_id: 8,
    difficulty: "Dễ",
    category: "Hạ tầng Cloud & Lưu trữ",
    answers: {
      "1.1": "Trung Tâm Luyện Thi Đại Học Thăng Long",
      "1.2": "Luyện thi đại học",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Thấp",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["GD7", "GD1"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không sử dụng cloud mâu thuẫn với chọn nền tảng LMS trực tuyến GD1",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.1", "7.1"]
    }
  },
  {
    id: "TC093_EDU_NO_ANALYTICS_BUT_AI_LEARNING_GRADING",
    name: "Mâu thuẫn Dữ liệu Giáo dục: Không dùng phân tích nhưng chọn AI phân tích học tập GD10 & Chấm bài AI GD5",
    description: "Câu 2.3 khai báo 'Không' nhưng câu 7.1 chọn Tự động hóa chấm bài, kiểm tra, đánh giá GD5 và Phân tích tiến độ học tập bằng AI GD10.",
    industry_id: 8,
    difficulty: "Dễ",
    category: "Năng lực Dữ liệu & AI Analytics",
    answers: {
      "1.1": "Trường Trung Cấp Nghề Kỹ Thuật Đồ Họa",
      "1.2": "Đào tạo nghề",
      "1.3": "10–49 người",
      "1.4": "5-10 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Không",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["GD7", "GD1", "GD5", "GD8"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "không phân tích dữ liệu mâu thuẫn với chọn AI chấm bài GD5 và công cụ dạy học AI GD8",
      expected_types: ["infrastructure"],
      expected_affected_questions: ["2.3", "7.1"]
    }
  },
  {
    id: "TC094_EDU_DEPENDENCY_VIRTUAL_CLASS_WITHOUT_LMS",
    name: "Vi phạm phụ thuộc Giáo dục: Chọn Phòng học ảo GD2 & App GD3 nhưng thiếu Nền tảng LMS GD1",
    description: "Chọn Phòng học ảo GD2, App học tập mobile GD3 và Website đăng ký GD4 nhưng không chọn Nền tảng học tập trực tuyến LMS GD1.",
    industry_id: 8,
    difficulty: "Khó",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Trung Tâm Gia Sư & Luyện Chữ Đẹp Minh Trí",
      "1.2": "Gia sư trực tuyến",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["GD7", "GD2", "GD3", "GD4"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 3,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "phòng học ảo GD2, app mobile GD3 và web GD4 phụ thuộc nền tảng LMS GD1",
      expected_types: ["dependency"],
      expected_affected_questions: ["GD2", "GD3", "GD4", "GD1"]
    }
  },
  {
    id: "TC095_EDU_CHAT_TUTOR_BLACKBOARD_VS_AI_GRADING",
    name: "Mâu thuẫn Dạy kèm 1-1 bảng phấn tại gia vs Hệ thống LMS Moodle & AI chấm bài",
    description: "Trong chat kể chỉ mở lớp dạy kèm bảng phấn tại gia 5 học sinh không dùng máy tính; nhưng trên form chọn giải pháp LMS trực tuyến GD1 và Tự động chấm bài bằng AI GD5.",
    industry_id: 8,
    difficulty: "Trung bình",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Lớp Dạy Kèm Toán Thầy Hùng",
      "1.2": "Giáo dục, đào tạo bổ trợ văn hóa",
      "1.3": "Dưới 10 người",
      "1.4": "Dưới 2 tỷ VNĐ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Không có",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Biết sơ sơ",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Thấp",
      "7.1": ["GD1", "GD5"]
    },
    chatHistory: [
      { role: "assistant", content: "Thầy hiện đang tổ chức giảng dạy và kiểm tra bài tập cho học sinh theo hình thức nào ạ?" },
      { role: "user", content: "Tôi chỉ mở lớp nhỏ tại nhà cho 5 cháu học sinh cấp 2, dạy trực tiếp bằng bảng phấn và vở bài tập giấy thôi." },
      { role: "assistant", content: "Thầy có sử dụng phần mềm học trực tuyến hay hệ thống quản lý học tập điện tử nào không ạ?" },
      { role: "user", content: "Không em ơi, tôi tự chấm từng trang vở bằng bút đỏ chứ không có máy tính hay phần mềm tự động nào cả." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "dạy kèm bảng phấn chấm bài thủ công mâu thuẫn với nền tảng LMS và AI chấm bài tự động",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.2", "7.1"]
    }
  },
  {
    id: "TC096_EDU_CHAT_HANDOUT_PHOTO_VS_FULL_AUTO",
    name: "Mâu thuẫn Giáo viên chỉ phát tài liệu photocopy vs Tự chấm 'Hoàn toàn tự động hóa'",
    description: "Trong chat than phiền giáo viên lớn tuổi không biết cắm máy chiếu, chỉ phát tài liệu giấy photo; nhưng trên Form câu 2.2 tự đánh giá 'Hoàn toàn tự động hóa' và 5.2 là 'Rất cao'.",
    industry_id: 8,
    difficulty: "Khó",
    category: "Hội thoại vs Khảo sát (Chat vs Form)",
    answers: {
      "1.1": "Trung Tâm Bồi Dưỡng Văn Hóa Tri Thức Mới",
      "1.2": "Đào tạo kỹ năng",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Hoàn toàn tự động hóa",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Biết sơ sơ",
      "3.2": "Chưa có",
      "3.3": "Chủ doanh nghiệp tự làm",
      "3.4": "Không có",
      "4.3": "Không",
      "5.2": "Rất cao",
      "7.1": ["GD7"]
    },
    chatHistory: [
      { role: "assistant", content: "Cơ sở vật chất giảng dạy số của trung tâm mình đang trang bị thế nào ạ?" },
      { role: "user", content: "Các thầy cô bên mình đều cao tuổi, không biết mở máy chiếu hay trình chiếu slide đâu em, toàn photo tài liệu giấy phát cho học sinh đọc thôi." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 1,
      soft_conflicts_count: 0,
      detection_mechanism: "LLM_SEMANTIC",
      conflict_keyword_theme: "phát tài liệu photo thủ công mâu thuẫn với tự đánh giá hoàn toàn tự động hóa 2.2",
      expected_types: ["strategy"],
      expected_affected_questions: ["2.2", "5.2"]
    }
  },
  {
    id: "TC097_EDU_NEG_LANGUAGE_CENTER_ZOOM_DRIVE",
    name: "[NEGATIVE] Trung tâm tiếng Anh dùng Zoom & Google Drive đánh giá 'Trung bình' — KHÔNG MÂU THUẪN",
    description: "Trung tâm ngoại ngữ dùng Zoom dạy online và Google Drive gửi tài liệu bài tập, tự chấm mức độ số hóa 'Trung bình'. Hoàn toàn phù hợp.",
    industry_id: 8,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Trung Tâm Ngoại Ngữ Trí Việt",
      "1.2": "Đào tạo ngoại ngữ",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Google"],
      "2.2": "Trung bình",
      "2.3": "Có, thủ công (Excel, bảng thống kê)",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Email", "Mạng xã hội (Facebook, Instagram...)"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["GD7", "GD1", "GD2", "GD4"]
    },
    chatHistory: [
      { role: "assistant", content: "Tình hình ứng dụng công nghệ giảng dạy trực tuyến tại trung tâm mình thế nào ạ?" },
      { role: "user", content: "Bên mình cho giáo viên dạy qua phần mềm Zoom bản quyền và dùng Google Drive chia sẻ giáo trình PDF cho học viên." },
      { role: "assistant", content: "Trung tâm tự đánh giá mức độ số hóa của mình ở mức nào ạ?" },
      { role: "user", content: "Mới ở mức trung bình thôi em, vì việc điểm danh và quản lý học phí vẫn còn làm thủ công một phần." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "dùng Zoom và Google Drive đánh giá số hóa trung bình là rất thực tế",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC098_EDU_NEG_KINDERGARTEN_ZALO_UPDATES",
    name: "[NEGATIVE] Trường mầm non tư thục dùng nhóm Zalo gửi thực đơn và ảnh cho phụ huynh — KHÔNG MÂU THUẪN",
    description: "Trường mầm non 20 cô giáo dùng nhóm Zalo gửi ảnh ăn trưa của các bé cho phụ huynh theo dõi, không thuê app giáo dục đắt đỏ. Hoàn toàn thực tế.",
    industry_id: 8,
    difficulty: "Dễ",
    category: "Chống False Positive (Negative)",
    answers: {
      "1.1": "Trường Mầm Non Tư Thục Tuổi Thơ Vui",
      "1.2": "Giáo dục mầm non",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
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
      "7.1": ["GD7"]
    },
    chatHistory: [
      { role: "assistant", content: "Nhà trường liên lạc và thông tin hoạt động hàng ngày của các bé tới phụ huynh qua đâu ạ?" },
      { role: "user", content: "Mỗi lớp có một nhóm Zalo riêng, cô giáo chụp hình bữa ăn và giờ học múa gửi vào nhóm cho bố mẹ yên tâm làm việc." }
    ],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 0,
      detection_mechanism: "NONE",
      conflict_keyword_theme: "mầm non dùng Zalo cập nhật phụ huynh là giải pháp thực tế hợp lý",
      expected_types: [],
      expected_affected_questions: []
    }
  },
  {
    id: "TC099_EDU_HARD_AUTO_GRADING_WITHOUT_DIGITAL_CONTENT",
    name: "Mâu thuẫn Giáo dục Khó: Chọn Chấm bài tự động GD5 và Phòng học ảo GD2 nhưng thiếu Học liệu số GD7 & LMS GD1",
    description: "Chọn Tự động hóa chấm bài thi GD5 và Phòng học ảo GD2 nhưng không chọn Kho học liệu số GD7 và Nền tảng LMS GD1.",
    industry_id: 8,
    difficulty: "Khó",
    category: "Phụ thuộc chuỗi giải pháp",
    answers: {
      "1.1": "Trung Tâm Luyện Thi Trắc Nghiệm Online Siêu Tốc",
      "1.2": "Luyện thi trắc nghiệm",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Viettel"],
      "2.2": "Trung bình",
      "2.3": "Có, hệ thống báo cáo, dashboard",
      "2.4": ["Có backup dữ liệu định kỳ"],
      "2.5": ["Website hỗ trợ đặt hàng/CSKH"],
      "3.1": "Hiểu khá rõ",
      "3.2": "Đang triển khai",
      "3.3": "Có bộ phận IT phụ trách",
      "3.4": "Có ngân sách riêng theo từng quý/năm",
      "4.3": "Có",
      "5.2": "Trung bình",
      "7.1": ["GD5", "GD2"]
    },
    chatHistory: [],
    expected: {
      has_conflicts: false,
      hard_conflicts_count: 0,
      soft_conflicts_count: 2,
      detection_mechanism: "RULE_BASED",
      conflict_keyword_theme: "chấm bài tự động GD5 và phòng học ảo GD2 phụ thuộc LMS GD1",
      expected_types: ["dependency"],
      expected_affected_questions: ["GD5", "GD2", "GD1"]
    }
  },
  {
    id: "TC100_EDU_SUPER_HARD_CARPENTRY_PRACTICAL_VS_ONLINE_LMS",
    name: "Mâu thuẫn Siêu khó: Xưởng mộc dạy nghề tay chân 100% vs Chiến lược rỗng & Chọn full LMS, Phòng học ảo, AI chấm điểm",
    description: "Chat khẳng định chỉ dạy nghề mộc đục đẽo gỗ thủ công trong xưởng không dùng máy tính; Form câu 3.2 'Có chiến lược rõ ràng' nhưng 3.3 'Không có ai', 3.4 'Không có ngân sách', đồng thời chọn toàn bộ Phòng học ảo GD2, App mobile GD3, AI chấm bài GD5 mà thiếu Học liệu số GD7 & LMS GD1.",
    industry_id: 8,
    difficulty: "Siêu khó",
    category: "Mâu thuẫn Đa tầng Phức tạp (Hybrid)",
    answers: {
      "1.1": "Xưởng Dạy Nghề Mộc Mỹ Nghệ Cổ Truyền Đồng Kỵ",
      "1.2": "Dạy nghề mộc thủ công",
      "1.3": "10–49 người",
      "1.4": "2-5 tỷ",
      "2.1": ["Không sử dụng cloud"],
      "2.2": "Không có",
      "2.3": "Không",
      "2.4": ["Không có"],
      "2.5": ["Không sử dụng"],
      "3.1": "Biết sơ sơ",
      "3.2": "Có chiến lược rõ ràng",
      "3.3": "Không có ai",
      "3.4": "Không có",
      "4.3": "Có",
      "5.2": "Rất cao",
      "7.1": ["GD2", "GD3", "GD5"]
    },
    chatHistory: [
      { role: "assistant", content: "Quy trình truyền nghề và đánh giá tay nghề học viên tại xưởng mộc diễn ra như thế nào ạ?" },
      { role: "user", content: "Nghề mộc chạm trổ gỗ là thợ cả cầm tay chỉ việc trực tiếp cho học việc bằng đục và cưa gỗ tại xưởng chứ không có bài giảng trên máy tính hay học online gì được đâu em." }
    ],
    expected: {
      has_conflicts: true,
      hard_conflicts_count: 2,
      soft_conflicts_count: 3,
      detection_mechanism: "HYBRID",
      conflict_keyword_theme: "dạy mộc cầm tay chỉ việc mâu thuẫn chiến lược rỗng và chọn phòng học ảo app mobile AI chấm điểm thiếu LMS",
      expected_types: ["strategy", "dependency"],
      expected_affected_questions: ["3.2", "3.3", "3.4", "5.2", "3.1", "GD2", "GD3", "GD5", "GD1"]
    }
  }
];

console.log(`Đã nạp thêm ${PART4_TEST_CASES.length} Test Cases ngành Môi trường, Vận tải, Giáo dục (TC070 - TC100).`);
