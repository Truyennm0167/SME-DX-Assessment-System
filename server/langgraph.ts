import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { Type } from "@google/genai";
import { ai } from "./gemini.js";
import { getSolutionsForIndustry, GROUP_QUESTIONS } from "./constants.js";

// Khai báo cấu trúc Annotation của LangGraph sử dụng Root mới
export const GraphState = Annotation.Root({
  session: Annotation<any>(),
  message: Annotation<string>(),
  reply: Annotation<string>(),
  extracted_slots: Annotation<any[]>(),
  detected_industry_id: Annotation<number | null>(),
  solutions_detected: Annotation<string[]>(),
  cross_validation_question: Annotation<string | null>(),
});

export type GraphStateT = typeof GraphState.State;

// NODE 1: Trích xuất thông tin (Extractor Node)
export async function extractorNode(state: GraphStateT) {
  const session = state.session;
  const message = state.message;

  if (!ai) {
    return {
      extracted_slots: [],
      detected_industry_id: null,
      solutions_detected: [],
    };
  }

  const currentIndustryId = state.detected_industry_id || session.industry_id;
  const industrySolutions = getSolutionsForIndustry(currentIndustryId);
  const activeSolutionsString = industrySolutions.map(s => `- ${s.code}: ${s.name}`).join("\n");

  const prompt = `Bạn là Trợ lý ảo tư vấn chuyển đổi số doanh nghiệp (bám sát Quyết định số 1567/QĐ-BKHCN của Bộ Khoa học và Công nghệ).
Nhiệm vụ của bạn là đọc tin nhắn mới nhất của người dùng dưới đây, kết hợp với lịch sử gần nhất để trích xuất các thông tin / mốc thực tế để tự động điền (Slot-Filling).

Tin nhắn mới của người dùng: "${message}"

Lịch sử cuộc trò chuyện gần dưới dạng bối cảnh:
${JSON.stringify(session.chatHistory.slice(-4))}

Hãy rà soát xem tin nhắn mới này có chứa thông tin trả lời cho các tiêu chí/mốc sau không:
- 1.1: Quy mô nhân sự (các mốc chuẩn hóa: 'Dưới 10 người', '10–49 người', '50–199 người', 'Từ 200 người trở lên')
- 1.2: Doanh thu năm gần nhất (các mốc chuẩn hóa: 'Dưới 2 tỷ VNĐ', '2-dưới 5 tỷ VNĐ', '5-10 tỷ', 'Trên 10 tỷ')
- 2.1: Nhà cung cấp hạ tầng Cloud điện toán đám mây ('Không sử dụng cloud', 'FPT', 'Viettel', 'VNPT', 'Google', 'Amazon', 'Microsoft')
- 2.2: Tự động hóa quy trình kinh doanh (mốc: 'Không có', 'Thấp', 'Trung bình', 'Cao', 'Hoàn toàn tự động hóa')
- 2.3: Phân tích dữ liệu để hỗ trợ ra quyết định (mốc: 'Không', 'Có, thủ công (Excel, bảng thống kê)', 'Có, hệ thống báo cáo, dashboard', 'Có, sử dụng phân tích nâng cao (AI, ML)')
- 2.4: Biện pháp an toàn thông tin/cybersecurity ('Không có', 'Chỉ dùng phần mềm diệt virus cơ bản', 'Có backup dữ liệu định kỳ', 'Có chính sách bảo mật và phân quyền', 'Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)')
- 2.5: Kênh giao tiếp với khách hàng ('Email', 'Mạng xã hội (Facebook, Instagram...)', 'Ứng dụng di động riêng', 'Tích hợp chatbot hoặc chăm sóc tự động', 'Website hỗ trợ đặt hàng/CSKH')
- 2.6: Mức độ thâm nhập của công nghệ số ('Không có', 'Thấp', 'Trung bình', 'Cao', 'Hoàn toàn số hóa')
- 3.1: Hiểu biết về lợi ích chuyển đổi số ('Không biết', 'Biết sơ sơ', 'Hiểu khái niệm cơ bản', 'Hiểu khá rõ', 'Hiểu rõ và chủ động áp dụng')
- 3.2: Kế hoạch chuyển đổi số ('Chưa có', 'Đang cân nhắc', 'Đã lên kế hoạch sơ bộ', 'Đang triển khai', 'Có chiến lược rõ ràng')
- 3.3: Ai phụ trách ('Không có ai', 'Chủ doanh nghiệp tự làm', 'Có bộ phận IT phụ trách', 'Có đội ngũ chuyên chuyên trách')
- 3.4: Ngân sách chuyển đổi số ('Không có', 'Có nhưng không rõ ràng', 'Có ngân sách riêng theo từng quý/năm', 'Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư')
- 4.1: Rào cản lớn nhất khi chuyển đổi số tại doanh nghiệp ('Thiếu ngân sách', 'Thiếu kiến thức/kỹ năng', 'Thiếu nhân lực chuyên trách', 'Không thấy rõ tính cần thiết', 'Không có hỗ trợ tư vấn từ bên ngoài', 'Không tìm được đối tác công nghệ phù hợp')
- 4.2: Cần hỗ trợ gì để thúc đẩy quá trình chuyển đổi số ('Đào tạo kỹ năng số chuyên môn', 'Tư vấn giải pháp, lộ trình thực tế', 'Vốn, hỗ trợ trợ cấp tài chính', 'Cung cấp công cụ/phần mềm miễn phí sử dụng thử', 'Kết nối với chuyên gia đầu ngành')
- 4.3: Mức độ sẵn sàng đầu tư vào công nghệ số trong 12 tháng tới ('Có', 'Không', 'Còn phân vân')
- 5.1: Mục tiêu chính khi chuyển đổi số của doanh nghiệp ('Tăng doanh thu', 'Tối ưu hóa chi phí', 'Nâng cao năng suất nhân sự', 'Tăng trải nghiệm khách hàng', 'Mở rộng phân khúc thị trường', 'Đổi mới sản xuất sản phẩm/dịch vụ')
- 5.2: Mức độ sẵn sàng chuyển đổi số của doanh nghiệp ('Rất thấp', 'Thấp', 'Trung bình', 'Cao', 'Rất cao')
- 5.3: Nỗ lực chuyển đổi số trước đây ('Không thành công', 'Rất ít hiệu quả', 'Tạm ổn', 'Tương đối thành công', 'Rất thành công')

Đồng thời, đối với đặc thù liên kết công nghệ của ngành hẹp hiện tại (Ngành ID: ${currentIndustryId}), hãy phát hiện xem người dùng có nhắc đến việc đã trang bị hoặc đang sử dụng các giải pháp phần mềm sau đây không:
${activeSolutionsString}

Trả về kết quả chuẩn định dạng JSON chứa chính xác:
1. "extracted_slots": Mảng các đối tượng { "question_id": chuỗi câu hỏi VD '1.1', "value": văn bản giá trị mốc được chuẩn hóa }
2. "detected_industry_id": ID của ngành nếu người dùng nêu rõ họ chuyển sang một ngành cụ thể (từ 1 đến 25), nếu không giữ nguyên null.
3. "solutions_detected": Mảng các chuỗi mã giải pháp chuyên ngành (VD: 'PMS_Core', 'WMS_Core') phát hiện được là người dùng đang sử dụng.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemma-4-31b-it",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            extracted_slots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question_id: { type: Type.STRING },
                  value: { type: Type.STRING }
                },
                required: ["question_id", "value"]
              }
            },
            detected_industry_id: { type: Type.INTEGER, nullable: true },
            solutions_detected: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["extracted_slots", "solutions_detected"]
        }
      }
    });

    const text = response.text ? response.text.trim() : "{}";
    const data = JSON.parse(text);
  
    console.log("[LANGGRAPH EXTRACTOR] Trích xuất thông tin thành công:", data);

    return {
      extracted_slots: data.extracted_slots || [],
      detected_industry_id: data.detected_industry_id || null,
      solutions_detected: data.solutions_detected || [],
    };
  } catch (error) {
    console.error("[LANGGRAPH EXTRACTOR ERROR]", error);
    return {
      extracted_slots: [],
      detected_industry_id: null,
      solutions_detected: []
    };
  }
}

// NODE 2: Kiểm tra chéo đồng nhất (Cross Validation Node)
export async function crossValidatorNode(state: GraphStateT) {
  const session = state.session;
  const solutionsDetected = state.solutions_detected || [];
  
  // Tổng hợp tất cả các giải pháp mà doanh nghiệp đang có (đã có từ trước + mới khai báo)
  const allSolutions = Array.from(new Set([
    ...(session.answers["7.1"] || []),
    ...solutionsDetected
  ]));

  const industryId = state.detected_industry_id || session.industry_id;
  const industrySolutions = getSolutionsForIndustry(industryId);

  let crossValidationQuestion: string | null = null;

  // Thực hiện đối soát kiểm tra chéo dựa trên quy chuẩn phụ thuộc công nghệ định nghĩa sẵn
  for (const solCode of allSolutions) {
    const solutionInfo = industrySolutions.find(s => s.code === solCode);
    if (solutionInfo && solutionInfo.depends_on_code) {
      const depCode = solutionInfo.depends_on_code;
      
      // Nếu giải pháp phụ thuộc không nằm trong tập giải pháp doanh nghiệp hiện có
      if (!allSolutions.includes(depCode)) {
        const depInfo = industrySolutions.find(s => s.code === depCode);
        const depName = depInfo ? depInfo.name : depCode;
        
        // Phát hiện mâu thuẫn phụ thuộc công nghệ! Ghi nhận câu hỏi chất vấn chéo
        crossValidationQuestion = `Anh/Chị đã trang bị và sử dụng giải pháp "${solutionInfo.name}", tuy nhiên hệ thống chưa ghi nhận thông tin về giải pháp nền tảng liên kết bắt buộc là "${depName}". Bên mình đã triển khai hay tích hợp "${depName}" chưa ạ?`;
        console.log(`[LANGGRAPH CROSS-VALIDATOR] Tìm thấy mâu thuẫn liên kết phụ thuộc: ${solCode} yêu cầu ${depCode}`);
        break; // Tối ưu hỏi từng mâu thuẫn một để tránh quá tải thông tin
      }
    }
  }

  return {
    cross_validation_question: crossValidationQuestion
  };
}

// NODE 3: Soạn thảo phản hồi (Responder Node)
export async function responderNode(state: GraphStateT) {
  const session = state.session;
  const message = state.message;
  const crossValidationQuestion = state.cross_validation_question;
  const extractedSlots = state.extracted_slots || [];

  if (!ai) {
    return { reply: "Hệ thống đang chạy trong chế độ demo." };
  }

  // Cập nhật giả định các câu hỏi đã có câu trả lời để tìm câu hỏi tiếp theo
  const tempAnswers = { ...(session.answers || {}) };
  for (const slot of extractedSlots) {
    if (slot.question_id && slot.value) {
      tempAnswers[slot.question_id] = slot.value;
    }
  }

  // Tìm câu hỏi đầu tiên còn trống từ nhóm 1 đến nhóm 5 để dẫn dắt phỏng vấn thông minh
  const trackGroups = [1, 2, 3, 4, 5];
  let nextMissingQuestionGuidance = "";

  for (const gId of trackGroups) {
    const qIds = GROUP_QUESTIONS[gId] || [];
    const missing = qIds.filter(id => {
      const val = tempAnswers[id];
      return val === undefined || val === null || val === "";
    });

    if (missing.length > 0) {
      nextMissingQuestionGuidance = `Trong Nhóm tiêu chí ${gId}, doanh nghiệp hiện chưa có câu trả lời hoàn thiện cho: [${missing.join(", ")}]. Hãy khéo léo gợi mở, phỏng vấn hoặc giải thích ý nghĩa của các tiêu chí này để họ chia sẻ thêm.`;
      break;
    }
  }

  if (!nextMissingQuestionGuidance) {
    // Nếu các nhóm 1-5 đã đầy đủ, kiểm tra phẩn công nghệ chuyên ngành (Nhóm 7)
    const selectedS7 = tempAnswers["7.1"] || [];
    if (selectedS7.length === 0) {
      nextMissingQuestionGuidance = "Hiện tại doanh nghiệp đã cung cấp đủ thông tin khảo sát chung, nhưng chưa ghi nhận giải pháp công nghệ chuyên ngành nào ở Nhóm 7. Hãy gợi nhắc họ nêu các phần mềm, ứng dụng họ sử dụng cho chuyên môn ngành.";
    }
  }

  const prompt = `Bạn là Trợ lý ảo tư vấn chuyển đổi số doanh nghiệp chuẩn quốc gia (SME-DX, Bộ Khoa học và Công nghệ).
Hãy soạn thảo phản hồi phân tích phản hồi thông minh, sâu sát bằng tiếng Việt ấm áp, hành chính nhưng dễ hiểu, truyền cảm hứng.

Tin nhắn mới từ doanh nghiệp: "${message}"

Bối cảnh doanh nghiệp:
- Tên công ty: ${session.company_name}
- Ngành nghề ID: ${state.detected_industry_id || session.industry_id}
- Số tiêu chí mới ghi nhận thêm qua hội thoại này: ${JSON.stringify(extractedSlots)}
- Giải pháp chuyên ngành phát hiện được: ${JSON.stringify(state.solutions_detected)}

Định hướng viết câu phản hồi:
${crossValidationQuestion ? `CỰC KỲ QUAN TRỌNG: Đang có mâu thuẫn liên kết phụ thuộc công nghệ. Bạn hãy tích hợp câu hỏi kiểm tra chéo sau vào lời phản hồi một cách tự nhiên tinh tế, giải thích tại sao hai giải pháp này cần đi kèm nhau:\n"${crossValidationQuestion}"` : `Hành trình tư duy tốt. Bạn hãy ghi nhận điểm phỏng vấn của họ, đưa ra lời giải thích sắc bén và dẫn dắt khéo léo để hỏi tiếp tiêu chí sau:\n${nextMissingQuestionGuidance || "Toàn bộ khảo sát đã hoàn tất đầy đủ 100%! Hãy chúc mừng nỗ lực của doanh nghiệp và mời họ xem bảng phân tích TOPSIS chi tiết ở bảng đồ thị phía trên."}`}

Trả về kết quả JSON chứa:
"reply": Văn bản phản hồi bằng Tiếng Việt chỉ chu, chuyên sâu, không dùng các ký tự markdown quá đà, xuống dòng phân đoạn rõ ràng để người đọc dễ theo dõi.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING }
          },
          required: ["reply"]
        }
      }
    });

    const parsed = JSON.parse(response.text ? response.text.trim() : "{}");
    return {
      reply: parsed.reply || "Cảm ơn thông tin của bên mình, tôi đã ghi nhận hệ thống."
    };
  } catch (error) {
    console.error("[LANGGRAPH RESPONDER ERROR]", error);
    return {
      reply: "Tôi đã tiếp nhận thông tin từ bạn và đã đồng bộ cập nhật hồ sơ khảo sát."
    };
  }
}

// Xây dựng sơ đồ điều phối với StateGraph
const workflow = new StateGraph(GraphState)
  .addNode("extractor", extractorNode)
  .addNode("crossValidator", crossValidatorNode)
  .addNode("responder", responderNode)
  .addEdge(START, "extractor")
  .addEdge("extractor", "crossValidator")
  .addEdge("crossValidator", "responder")
  .addEdge("responder", END);

// Biên dịch đồ thị
export const agentGraph = workflow.compile();
