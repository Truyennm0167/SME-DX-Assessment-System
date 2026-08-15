import { ai, ENV, generateContentWithFallback } from "../../../config/index.js";
import { GraphStateT } from "../state.js";

// NODE 1: Supervisor Node (Router between RAG_SEARCH and SURVEY)
export async function supervisorNode(state: GraphStateT) {
  const session = state.session;
  const message = state.message || state.question || "";

  if (!ai) {
    console.warn("[SUPERVISOR] Chạy chế độ demo, mặc định chuyển SURVEY");
    return { intent: "SURVEY" };
  }

  const historyContext = session?.chatHistory
    ? session.chatHistory.slice(-4).map((h: any) => ({ role: h.role, content: h.content }))
    : [];

  const prompt = `
    Lịch sử cuộc trò chuyện gần dưới dạng bối cảnh:
    ${JSON.stringify(historyContext)}
    
    Phân loại intent của người dùng:
    Câu hỏi: ${message}

    Chỉ trả lời bằng **RAG_SEARCH** hoặc **SURVEY**:
    - **RAG_SEARCH**: Khi người dùng hỏi đáp kiến thức, tra cứu văn bản pháp luật, quy định, thông tư, nghị định, quyết định 1567...
    - **SURVEY**: Khi người dùng cung cấp thông tin doanh nghiệp (quy mô, doanh thu, hiện trạng công nghệ...), trả lời câu hỏi khảo sát, hoặc yêu cầu chỉnh sửa/thay đổi đáp án, giải thích/xử lý mâu thuẫn trong khảo sát.`;

  try {
    console.log("[SUPERVISOR] Kích hoạt Supervisor...");
    const response = await generateContentWithFallback({
      model: ENV.SUPERVISOR_LLM || "gemini-3.1-flash-lite",
      contents: prompt,
      config: {
        temperature: 0.0,
      }
    });

    const text = response.text ? response.text.trim().toUpperCase() : "SURVEY";
    const intent = text.includes("RAG_SEARCH") ? "RAG_SEARCH" : "SURVEY";
    console.log(`🧭 Intent: ${intent}`);
    return { intent };
  } catch (error) {
    console.error("[SUPERVISOR ERROR]", error);
    state.reply = "Xin lỗi, hệ thống đang gặp sự cố. Vui lòng thử lại sau.";
    state["intent"] = "ERROR";
    return state;
  }
}
