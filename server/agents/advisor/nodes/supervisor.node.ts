import { ai, ENV, generateContentWithFallback } from "../../../config/index.js";
import { retrieve } from "../../../services/rag.service.js";
import { AdvisorGraphStateT } from "../state.js";

// NODE 1: ADVISOR SUPERVISOR NODE (Retrieve + Intent Routing between RAG and ADVISOR_CHAT)
export async function advisorSupervisorNode(state: AdvisorGraphStateT) {
  const session = state.session;
  const message = state.message || "";

  if (!ai) {
    return { intent: "ADVISOR_CHAT", docs: [] };
  }

  // Bước 1: Truy vấn tài liệu liên quan từ pgvector
  let docs: any[] = [];
  try {
    docs = await retrieve(message);
    console.log(`[ADVISOR SUPERVISOR] Đã truy vấn ${docs.length} tài liệu từ pgvector.`);
  } catch (error) {
    console.error("[ADVISOR SUPERVISOR] Lỗi truy vấn tài liệu:", error);
  }

  // Bước 2: Phân tích ý định người dùng
  const docsContext = docs.length > 0
    ? docs.slice(0, 3).map(d => `[${d.metadata?.doc_title || "?"}] ${d.page_content.substring(0, 200)}...`).join("\n")
    : "Không có tài liệu liên quan";

  const intentPrompt = `Bạn là bộ phận điều phối tư vấn chuyển đổi số cho doanh nghiệp.

Lịch sử trò chuyện gần:
${JSON.stringify(session.chatHistory?.slice(-4).map((h: any) => ({ role: h.role, content: h.content })))}

Tin nhắn mới từ người dùng: "${message}"

Tài liệu pháp lý tìm được:
${docsContext}

Phân loại ý định:
- **RAG**: Nếu người dùng muốn tra cứu văn bản pháp lý, quyết định, nghị định, thông tư, quy định cụ thể VÀ tài liệu tìm được có đủ thông tin liên quan trực tiếp để trả lời.
- **ADVISOR_CHAT**: Nếu người dùng hỏi về kết quả báo cáo đánh giá, xin tư vấn giải pháp công nghệ, hỏi về lộ trình CĐS, hoặc tài liệu tìm được không đủ thông tin để trả lời.

Chỉ trả lời bằng **RAG** hoặc **ADVISOR_CHAT**.`;

  try {
    console.log("[ADVISOR SUPERVISOR] Kích hoạt phân tích ý định...");
    const response = await generateContentWithFallback({
      model: ENV.GRADER_LLM || "gemini-3.1-flash-lite",
      contents: intentPrompt,
      config: { temperature: 0.0 }
    });

    const text = response.text ? response.text.trim().toUpperCase() : "ADVISOR_CHAT";
    const intent = text.includes("RAG") ? "RAG" : "ADVISOR_CHAT";
    console.log(`[ADVISOR SUPERVISOR] 🧭 Intent: ${intent}`);

    return { intent, docs };
  } catch (error) {
    console.error("[ADVISOR SUPERVISOR ERROR]", error);
    return { intent: "ADVISOR_CHAT", docs };
  }
}
