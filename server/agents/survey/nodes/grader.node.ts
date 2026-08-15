import { ai, ENV, generateContentWithFallback } from "../../../config/index.js";
import { retrieve } from "../../../services/rag.service.js";
import { GraphStateT } from "../state.js";

// NODE 2a: Grader Node — Retrieve tài liệu và chấm điểm phù hợp
export async function graderNode(state: GraphStateT) {
  if (state["intent"] === "ERROR") {
    return state;
  }

  const message = state.message || state.question || "";

  if (!ai) {
    return {
      reply: "Hệ thống đang chạy trong chế độ demo.",
      answer: "Hệ thống đang chạy trong chế độ demo."
    };
  }

  // 1. Chuẩn bị bối cảnh chấm điểm (nếu đã truyền sẵn trong state thì dùng trực tiếp)
  let docs: any[] = state.docs || [];
  let context: string = state.context || "";

  if (!context && docs.length === 0) {
    try {
      docs = await retrieve(message);
      console.log(`[GRADER] Đã tìm và xếp hạng ${docs.length} tài liệu phù hợp.`);
      context = docs.length > 0
        ? docs.map(d => d.page_content).join("\n\n---\n\n")
        : "Không có tài liệu";
    } catch (error) {
      console.error("[GRADER ERROR] Truy xuất tài liệu thất bại:", error);
      return { grade: "ERROR", docs: [] };
    }
  } else if (!context && docs.length > 0) {
    context = docs.map(d => d.page_content).join("\n\n---\n\n");
  }

  const session = state.session;
  const historyContext = JSON.stringify(
    (session?.chatHistory || (state as any).chatHistory || [])
      .slice(-4)
      .map((h: any) => ({ role: h.role, content: h.content }))
  );

  const graderPrompt = `Bạn là chuyên gia đánh giá tài liệu pháp luật.
Đánh giá xem các tài liệu được cung cấp có đủ thông tin để trả lời câu hỏi một cách CHÍNH XÁC và ĐẦY ĐỦ không?

Lịch sử cuộc trò chuyện gần dưới dạng bối cảnh:
${historyContext}

Câu hỏi: ${message}

Tài liệu:
${context}

Trả lời chỉ bằng **YES** hoặc **NO**.   
- YES nếu có đủ thông tin chính xác.
- NO nếu thiếu thông tin, mơ hồ, hoặc không liên quan trực tiếp.`;

  let grade = "NO";
  try {
    console.log("[GRADER] Kích hoạt Grader...");
    const response = await generateContentWithFallback({
      model: ENV.GRADER_LLM || "gemini-3.1-flash-lite",
      contents: graderPrompt,
      config: {
        temperature: 0.0,
      }
    });
    const score = response.text ? response.text.toUpperCase() : "NO";
    grade = score.includes("YES") ? "YES" : "NO";
    console.log(`📊 Grader đánh giá tài liệu: ${grade}`);
  } catch (error) {
    console.error("[GRADER ERROR]", error);
    grade = "ERROR";
  }

  return {
    docs: docs,
    grade: grade,
    context: context,
  };
}
