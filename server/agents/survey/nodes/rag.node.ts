import { ai, ENV, generateContentWithFallback } from "../../../config/index.js";
import { GraphStateT } from "../state.js";

// NODE 2b: RAG Node — Sinh câu trả lời từ tài liệu pháp lý
export async function ragNode(state: GraphStateT) {
  const message = state.message || state.question || "";
  const docs = state.docs || [];

  console.log("📊 Grader đánh giá đủ thông tin. Bật RAG...");
  const ragContext = docs.map((d: any) => {
    const docTitle = d.metadata?.doc_title || "Không rõ";
    const hierarchyPath = d.metadata?.hierarchy_path || "Không rõ";
    return `Nguồn: ${docTitle} | ${hierarchyPath}\n${d.page_content}`;
  }).join("\n\n---\n\n");

  const session = state.session;
  const historyContext = JSON.stringify(
    (session?.chatHistory || (state as any).chatHistory || [])
      .slice(-4)
      .map((h: any) => ({ role: h.role, content: h.content }))
  );

  const ragPrompt = `Bạn là chuyên gia pháp luật Việt Nam về Chuyển đổi số.
Trả lời CHÍNH XÁC, TRÍCH DẪN NGUỒN (văn bản, Điều, Khoản, hierarchy_path).
Chỉ dùng thông tin từ context. Không suy diễn.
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

Context:
${ragContext}

Câu hỏi: ${message}

Trả lời:`;

  let reply = "";
  let source = "vector_rag";
  try {
    console.log("[RAG NODE] Kích hoạt RAG...");
    const response = await generateContentWithFallback({
      model: ENV.RAG_LLM || "gemini-3.1-flash-lite",
      contents: ragPrompt,
      config: {
        temperature: 0.1,
      }
    });
    reply = response.text || "";
  } catch (error: any) {
    console.error("[RAG NODE ERROR]", error);
    reply = "Gặp sự cố khi tổng hợp câu trả lời từ tài liệu pháp lý.";
    source = "error";
  }

  return {
    reply: reply,
    answer: reply,
    source: source,
  };
}
