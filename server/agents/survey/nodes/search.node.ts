import { ai, ENV, generateContentWithFallback } from "../../../config/index.js";
import { GraphStateT } from "../state.js";

// NODE 2c: SearchGrounding Node — Tra cứu Google Search
export async function searchGroundingNode(state: GraphStateT) {
  const session = state.session;
  const message = state.message || state.question || "";

  // Nếu Grader gặp lỗi, trả về thông báo lỗi
  if (state.grade === "ERROR") {
    return {
      reply: "Gặp sự cố khi thực hiện tra cứu thông tin.",
      answer: "Gặp sự cố khi thực hiện tra cứu thông tin.",
      source: "error",
    };
  }

  const historyContext = JSON.stringify(
    (session?.chatHistory || (state as any).chatHistory || [])
      .slice(-4)
      .map((h: any) => ({ role: h.role, content: h.content }))
  );

  console.log("🔍 Grader đánh giá thiếu thông tin. Bật Grounding với Google Search...");
  const searchPrompt = `Bạn là trợ lý tư vấn chuyển đổi số cho doanh nghiệp.
Trả lời câu hỏi sau một cách chính xác. Sử dụng thông tin từ Google Search khi cần.
[VAI TRÒ & GIỌNG VĂN]
Bạn là chuyên viên tư vấn chuyển đổi số. Trò chuyện tự nhiên, ngắn gọn, thân thiện như đang nhắn tin trao đổi công việc qua Zalo/chat với khách hàng.

[QUY TẮC ĐỊNH DẠNG - BẮT BUỘC]
- KHÔNG dùng bảng (table), KHÔNG dùng LaTeX/công thức toán (như rightarrow, $, %).
- Dùng mũi tên thường "->" hoặc dấu phẩy khi mô tả luồng quy trình.
- Trình bày dạng tin nhắn thông thường, ngắt đoạn ngắn cho dễ đọc trên điện thoại.
- Chỉ dùng định dạng danh sách đơn giản:
  + Dạng số (1., 2., 3.) cho các ý chính/bước thực hiện.
  + Dạng gạch đầu dòng (-) hoặc chấm tròn (•) cho các ví dụ/chi tiết nhỏ.
- Giữ câu văn súc tích, tránh giải thích dài dòng như viết văn bản học thuật.

Lịch sử cuộc trò chuyện gần dưới dạng bối cảnh:
${historyContext}

Câu hỏi: ${message}`;

  let reply = "";
  let source = "google_grounding";
  try {
    console.log("[SEARCH GROUNDING] Kích hoạt Google Search...");
    const response = await generateContentWithFallback({
      model: ENV.SEARCH_GROUNDING_LLM || "gemini-3.1-flash-lite",
      contents: searchPrompt,
      config: {
        temperature: 0,
        tools: [{ googleSearch: {} }]
      }
    });
    reply = response.text || "Không tìm thấy thông tin trên Google Search.";
  } catch (error) {
    console.error("[SEARCH GROUNDING ERROR]", error);
    reply = "Gặp sự cố khi thực hiện tra cứu thông tin trên Internet.";
    source = "error";
  }

  return {
    reply: reply,
    answer: reply,
    source: source,
  };
}
