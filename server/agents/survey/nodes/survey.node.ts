import { Type } from "@google/genai";
import { ai, ENV, generateContentWithFallback } from "../../../config/index.js";
import { getSolutionsForIndustry, INDUSTRIES } from "../../../constants/index.js";
import { GraphStateT } from "../state.js";

// NODE 3: Survey Node (Slot filling & next question guidance)
export async function surveyNode(state: GraphStateT) {
  if (state["intent"] === "ERROR") {
    return state;
  }

  const session = state.session;
  const message = state.message || state.question || "";

  if (!ai) {
    return {
      reply: "Hệ thống đang chạy trong chế độ demo.",
      answer: "Hệ thống đang chạy trong chế độ demo."
    };
  }

  const currentIndustryId = Number(session?.industry_id) || 1;
  const industryObj = INDUSTRIES.find((industry) => industry.id === currentIndustryId);
  const industryName = industryObj ? industryObj.name : "Chưa xác định";
  const industrySolutions = getSolutionsForIndustry(currentIndustryId);
  const activeSolutionsString = industrySolutions.map(s => `- ${s.code}: ${s.name}`).join("\n");

  // Tổng hợp dữ liệu khảo sát hiện có
  const currentResponses = {
    ...(session?.answers || {}),
    ...(state.survey_responses || {})
  };

  // Làm sạch dữ liệu để tránh gửi các khóa kỹ thuật lên prompt
  const cleanResponses: Record<string, string> = {};
  for (const [k, v] of Object.entries(currentResponses)) {
    if (!k.startsWith("_") && k !== "7.1") {
      cleanResponses[k] = String(v);
    }
  }
  console.log("[SURVEY] Trạng thái khảo sát hiện tại:", cleanResponses);

  const prompt = `Bạn là trợ lý khảo sát chuyển đổi số theo Quyết định 1567.
Ngành nghề của doanh nghiệp là: ${industryName}
Người dùng: ${message}

Trạng thái khảo sát hiện tại của doanh nghiệp: ${JSON.stringify(cleanResponses)}
Lịch sử cuộc trò chuyện gần dưới dạng bối cảnh:
${JSON.stringify((session?.chatHistory || []).slice(-4).map((h: any) => ({ role: h.role, content: h.content })))}

Danh sách câu hỏi khảo sát:
- 1.1: Quy mô nhân sự (các mốc chuẩn hóa: 'Dưới 10 người', '10–49 người', '50–199 người', 'Từ 200 người trở lên')
- 1.2: Doanh thu năm gần nhất (các mốc chuẩn hóa: 'Dưới 2 tỷ VNĐ', '2-dưới 5 tỷ VNĐ', '5-10 tỷ', 'Trên 10 tỷ')
- 2.1: Nhà cung cấp hạ tầng Cloud điện toán đám mây ('Không sử dụng cloud', 'FPT', 'Viettel', 'VNPT', 'Google', 'Amazon', 'Microsoft', 'Khác')
- 2.2: Tự động hóa quy trình kinh doanh (mốc: 'Không có', 'Thấp', 'Trung bình', 'Cao', 'Hoàn toàn tự động hóa')
- 2.3: Phân tích dữ liệu để hỗ trợ ra quyết định (mốc: 'Không', 'Có, thủ công (Excel, bảng thống kê)', 'Có, hệ thống báo cáo, dashboard', 'Có, sử dụng phân tích nâng cao (AI, ML)')
- 2.4: Biện pháp an toàn thông tin/cybersecurity ('Không có', 'Chỉ dùng phần mềm diệt virus cơ bản', 'Có backup dữ liệu định kỳ', 'Có chính sách bảo mật và phân quyền', 'Có giải pháp bảo mật toàn diện (MFA, encryption, giám sát hệ thống)')
- 2.5: Kênh giao tiếp với khách hàng ('Email', 'Mạng xã hội (Facebook, Instagram...)', 'Ứng dụng di động riêng', 'Tích hợp chatbot hoặc chăm sóc tự động', 'Website hỗ trợ đặt hàng/CSKH')
- 2.6: Mức độ thâm nhập của công nghệ số ('Không có', 'Thấp', 'Trung bình', 'Cao', 'Hoàn toàn số hóa')
- 3.1: Hiểu biết về lợi ích chuyển đổi số ('Không biết', 'Biết sơ sơ', 'Hiểu khái niệm cơ bản', 'Hiểu khá rõ', 'Hiểu rõ và chủ động áp dụng')
- 3.2: Kế hoạch chuyển đổi số ('Chưa có', 'Đang cân nhắc', 'Đã lên kế hoạch sơ bộ', 'Đang triển khai', 'Có chiến lược rõ ràng')
- 3.3: Ai phụ trách ('Không có ai', 'Chủ doanh nghiệp tự làm', 'Có bộ phận IT phụ trách', 'Có đội ngũ chuyên trách')
- 3.4: Ngân sách chuyển đổi số ('Không có', 'Có nhưng không rõ ràng', 'Có ngân sách riêng theo từng quý/năm', 'Có kế hoạch đầu tư rõ ràng, có kỳ vọng hoàn vốn đầu tư')
- 4.1: Rào cản lớn nhất khi chuyển đổi số tại doanh nghiệp ('Thiếu ngân sách', 'Thiếu kiến thức/kỹ năng', 'Thiếu nhân lực chuyên trách', 'Không thấy rõ tính cần thiết', 'Không có hỗ trợ tư vấn từ bên ngoài', 'Không tìm được đối tác công nghệ phù hợp')
- 4.2: Cần hỗ trợ gì để thúc đẩy quá trình chuyển đổi số ('Đào tạo kỹ năng số chuyên môn', 'Tư vấn giải pháp, lộ trình thực tế', 'Vốn, hỗ trợ trợ cấp tài chính', 'Cung cấp công cụ/phần mềm miễn phí sử dụng thử', 'Kết nối với chuyên gia đầu ngành')
- 4.3: Mức độ sẵn sàng đầu tư vào công nghệ số trong 12 tháng tới ('Có', 'Không', 'Còn phân vân')
- 4.4: Doanh nghiệp có từng nhận hỗ trợ từ các chương trình quốc gia hoặc hiệp hội (nếu có)? ('Không', 'Có nghe nhưng chưa tham gia', 'Đã từng nộp đăng ký', 'Đang tham gia chương trình hỗ trợ (ví dụ: RDX, SMEdx...)')
- 5.1: Mục tiêu chính khi chuyển đổi số của doanh nghiệp ('Tăng doanh thu', 'Tối ưu hóa chi phí', 'Nâng cao năng suất nhân sự', 'Tăng trải nghiệm khách hàng', 'Mở rộng phân khúc thị trường', 'Đổi mới sản xuất sản phẩm/dịch vụ')
- 5.2: Mức độ sẵn sàng chuyển đổi số của doanh nghiệp ('Rất thấp', 'Thấp', 'Trung bình', 'Cao', 'Rất cao')
- 5.3: Nỗ lực chuyển đổi số trước đây ('Không thành công', 'Rất ít hiệu quả', 'Tạm ổn', 'Tương đối thành công', 'Rất thành công')
Trong đó: Câu 2.1, 2.4, 2.5, 4.1, 4.2, 5.1 là những câu dạng check box được chọn nhiều đáp án. Các câu còn lại là dạng radio button, chỉ chọn 1 đáp án.

Đồng thời, đối với đặc thù liên kết công nghệ của ngành hẹp hiện tại (Ngành ID: ${currentIndustryId}), hãy phát hiện xem người dùng có nhắc đến việc đã trang bị hoặc đang sử dụng các giải pháp phần mềm sau đây không:
${activeSolutionsString}

Hãy:
1. Bóc tách thông tin dựa theo danh sách câu hỏi và cập nhật vào survey_responses_delta.
   - NẾU người dùng đang đính chính, chỉnh sửa câu trả lời cũ hoặc giải thích/xử lý mâu thuẫn đã được hệ thống cảnh báo: hãy trích xuất giá trị mới vào survey_responses_delta để cập nhật lại câu trả lời.
2. Xác định next_question_id (ID câu hỏi tiếp theo cần hỏi, nếu toàn bộ câu hỏi đã có câu trả lời hoặc người dùng chỉ đang chỉnh sửa/xử lý mâu thuẫn thì trả về "DONE").
3. Sinh 2-3 gợi ý trả lời cá nhân hóa ngắn gọn, gần gũi theo ngành nghề và quy mô.
4. Phát hiện xem người dùng có nhắc đến việc đã trang bị hoặc đang sử dụng các giải pháp phần mềm chuyên ngành ở trên hay không. Trích xuất mã giải pháp vào solutions_detected.

Trả về kết quả JSON chứa chính xác:
- "survey_responses_delta": Mảng các đối tượng chứa cặp khóa-trị (question_id, value) các thông tin khảo sát mới bóc tách được hoặc các câu trả lời vừa được điều chỉnh.
- "next_question_id": Chuỗi câu hỏi khảo sát tiếp theo cần hỏi (VD: '1.2' hoặc 'DONE').
- "suggested_options": Mảng 2-3 gợi ý trả lời ngắn gọn, gần gũi.
- "explanation_or_query": Lời phản hồi tự nhiên, thân thiện. Nếu người dùng đang điều chỉnh đáp án hoặc giải quyết mâu thuẫn, hãy xác nhận rõ ràng rằng bạn đã cập nhật lại câu trả lời tương ứng và khuyến khích họ bấm nút "Hoàn thành khảo sát" khi đã sẵn sàng; nếu đang khảo sát tiếp thì hỏi khéo câu tiếp theo.
- "solutions_detected": Mảng các chuỗi mã giải pháp chuyên ngành phát hiện được.`;

  try {
    console.log("[SURVEY NODE] Kích hoạt Survey Node...");
    const response = await generateContentWithFallback({
      model: ENV.SURVEY_LLM || "gemini-3.1-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            survey_responses_delta: {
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
            next_question_id: { type: Type.STRING },
            suggested_options: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            explanation_or_query: { type: Type.STRING },
            solutions_detected: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["survey_responses_delta", "next_question_id", "suggested_options", "explanation_or_query", "solutions_detected"]
        }
      }
    });

    let parsed: any = {};
    if (response.text) {
      try {
        parsed = JSON.parse(response.text.trim());
      } catch (e) {
        const match = response.text.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            parsed = JSON.parse(match[0]);
          } catch (e2) {
            console.error("[SURVEY NODE] Failed to parse JSON response", e2);
          }
        } else {
          console.error("[SURVEY NODE] Invalid JSON response", e);
        }
      }
    }
    const delta = parsed.survey_responses_delta || [];
    const solutionsDetected = parsed.solutions_detected || [];

    // Chuyển đổi delta sang extracted_slots dạng mảng [{ question_id, value }]
    const extracted_slots = Array.isArray(delta)
      ? delta
      : Object.entries(delta).map(([key, val]) => ({
        question_id: key,
        value: val
      }));

    // Chuyển đổi delta sang map Record<string, string> cho survey_responses
    const surveyResponsesDelta = Array.isArray(delta)
      ? Object.fromEntries(delta.map((d: any) => [d.question_id, d.value]))
      : delta;

    // Giữ nguyên câu trả lời cá nhân hóa từ LLM, chỉ dùng câu mặc định nếu LLM không trả về explanation_or_query
    let finalReply = parsed.explanation_or_query || "";
    if (!finalReply) {
      if (parsed.next_question_id === "DONE") {
        finalReply = `Chúc mừng anh/chị đã hoàn thành khảo sát. Hãy kiểm tra lại các lựa chọn của mình (form khảo sát bên phải) và nhấn nút "Hoàn thành khảo sát" để hệ thống đánh giá chuyên sâu và xem kết quả anh/chị nhé!`;
      } else {
        finalReply = "Tôi đã tiếp nhận thông tin từ bạn và đã đồng bộ cập nhật hồ sơ khảo sát.";
      }
    }

    return {
      survey_responses: surveyResponsesDelta,
      extracted_slots: extracted_slots,
      solutions_detected: solutionsDetected,
      next_question_id: parsed.next_question_id || "",
      suggested_options: parsed.suggested_options || [],
      reply: finalReply,
      answer: finalReply,
    };
  } catch (error) {
    console.error("[LANGGRAPH SURVEY ERROR]", error);
    return {
      reply: "Tôi đã tiếp nhận thông tin từ bạn và đã đồng bộ cập nhật hồ sơ khảo sát.",
      answer: "Tôi đã tiếp nhận thông tin từ bạn và đã đồng bộ cập nhật hồ sơ khảo sát.",
      is_error: true,
      error: error
    };
  }
}
