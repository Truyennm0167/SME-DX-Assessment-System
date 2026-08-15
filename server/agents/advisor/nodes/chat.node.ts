import { ai, ENV, generateContentWithFallback } from "../../../config/index.js";
import { AdvisorGraphStateT } from "../state.js";

// NODE 2: ADVISOR CHAT NODE (Tư vấn dựa trên Báo cáo + Google Search)
export async function advisorChatNode(state: AdvisorGraphStateT) {
  const session = state.session;
  const message = state.message || "";
  const advisorReport = state.advisor_report || "";

  if (!ai) {
    return {
      reply: "Hệ thống đang chạy trong chế độ demo.",
      source: "demo"
    };
  }

  const chatHistoryContext = JSON.stringify(
    session.chatHistory?.slice(-6).map((h: any) => ({ role: h.role, content: h.content }))
  );

  const systemPrompt = `Bạn là Trợ lý Tư vấn Chuyển đổi số (CĐS) chuyên nghiệp, cá nhân hóa cho doanh nghiệp "${session.enterprise_name}".

═══════════════════════════════════════
BÁO CÁO PHÂN TÍCH CĐS CỦA DOANH NGHIỆP
(Đây là "bộ nhớ lõi" — nền tảng ngữ cảnh của bạn)
═══════════════════════════════════════
${advisorReport || "(Báo cáo đang được sinh, chưa sẵn sàng. Hãy trả lời dựa trên kiến thức chung.)"}

═══════════════════════════════════════
LỊCH SỬ TRÒ CHUYỆN GẦN
═══════════════════════════════════════
${chatHistoryContext}

═══════════════════════════════════════
NGUYÊN TẮC PHẢN HỒI
═══════════════════════════════════════
1. Ưu tiên trả lời dựa trên nội dung Báo cáo phân tích ở trên.
2. Khi người dùng hỏi về giải pháp công nghệ, hãy tìm kiếm thêm thông tin thực tế trên thị trường Việt Nam.
3. Luôn cá nhân hóa câu trả lời theo quy mô, ngành nghề và hiện trạng cụ thể của doanh nghiệp.
4. Nếu người dùng hỏi làm rõ nội dung báo cáo, trích dẫn cụ thể phần liên quan.
5. Trả lời bằng Tiếng Việt tự nhiên, chuyên nghiệp. Dùng markdown nhẹ, xuống dòng phân đoạn rõ ràng.

Câu hỏi của người dùng: ${message}`;

  try {
    console.log("[ADVISOR CHAT] Kích hoạt tư vấn chuyên sâu...");
    const response = await generateContentWithFallback({
      model: ENV.ADVISOR_LLM || "gemini-3.1-flash-lite",
      contents: systemPrompt,
      config: {
        temperature: 0.4,
        tools: [{ googleSearch: {} }]
      }
    });

    const reply = response.text || "Tôi cần thêm thông tin để tư vấn cho bạn. Vui lòng mô tả rõ hơn nhu cầu.";
    console.log(`[ADVISOR CHAT] ✅ Phản hồi tư vấn (${reply.length} ký tự).`);

    return {
      reply,
      source: "advisor_chat"
    };
  } catch (error) {
    console.error("[ADVISOR CHAT ERROR]", error);
    return {
      reply: "Xin lỗi, có sự cố khi xử lý yêu cầu tư vấn. Vui lòng thử lại.",
      source: "error"
    };
  }
}
