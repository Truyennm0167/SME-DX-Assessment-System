import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { ai } from "./gemini.js";
import { retrieve } from "./retrieve.js";
import { saveAdvisorReport } from "./db.js";
import { getSolutionsForIndustry } from "./constants.js";
import { SurveySession, TopsisResult } from "./types.js";
import dotenv from "dotenv";
dotenv.config();

const advisor_llm = process.env.ADVISOR_LLM;
const report_generator_llm = process.env.REPORT_GENERATOR_LLM;
const rag_llm = process.env.RAG_LLM;
const grader_llm = process.env.GRADER_LLM;

// ============================================================================
// ADVISOR GRAPH STATE
// ============================================================================
export const AdvisorGraphState = Annotation.Root({
  session: Annotation<any>(),
  message: Annotation<string>(),
  reply: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  advisor_report: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  docs: Annotation<any[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  intent: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  grade: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  source: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
});

export type AdvisorGraphStateT = typeof AdvisorGraphState.State;

// ============================================================================
// REPORT GENERATOR (Background Task — Hàm độc lập, KHÔNG nằm trong graph)
// Chạy 1 lần duy nhất ngay khi khảo sát hoàn thành.
// ============================================================================
export async function generateAdvisorReport(
  session: SurveySession,
  topsisResult: TopsisResult | null
): Promise<string> {
  if (!ai) {
    console.warn("[REPORT GENERATOR] Chạy chế độ demo, bỏ qua sinh báo cáo.");
    return "";
  }

  const industrySolutions = getSolutionsForIndustry(session.industry_id);
  const selectedSolutions = session.answers?.["7.1"] || [];
  const matchedSolutions = industrySolutions
    .filter(s => selectedSolutions.includes(s.code))
    .map(s => `- ${s.name} (${s.group})`)
    .join("\n");
  const unmatchedSolutions = industrySolutions
    .filter(s => !selectedSolutions.includes(s.code))
    .map(s => `- ${s.name} (${s.group})`)
    .join("\n");

  // Tổng hợp toàn bộ câu trả lời khảo sát
  const answersText = Object.entries(session.answers || {})
    .filter(([k]) => k !== "7.1" && !k.startsWith("_"))
    .map(([qId, value]) => {
      const displayValue = Array.isArray(value) ? value.join(", ") : String(value);
      return `- Câu ${qId}: ${displayValue}`;
    })
    .join("\n");

  const prompt = `Bạn là chuyên gia phân tích Chuyển đổi số (CĐS) doanh nghiệp nhỏ và vừa (SME) Việt Nam, thuộc chương trình đánh giá theo Quyết định 1567/QĐ-BKHCN.

Hãy phân tích TOÀN DIỆN kết quả khảo sát CĐS sau đây và tạo BÁO CÁO PHÂN TÍCH CHUYÊN SÂU cho doanh nghiệp.

═══════════════════════════════════════
THÔNG TIN DOANH NGHIỆP
═══════════════════════════════════════
• Tên: ${session.enterprise_name}
• Mã số thuế: ${session.tax_id}
• Ngành hẹp ID: ${session.industry_id}
• Địa chỉ: ${session.address || "Không có"}

═══════════════════════════════════════
KẾT QUẢ ĐIỂM TOPSIS
═══════════════════════════════════════
• Điểm TOPSIS (thang 100): ${topsisResult?.final_score_100 ?? "N/A"}
• Cấp độ CĐS: ${topsisResult?.dx_level ?? "N/A"}
• Xếp hạng: ${topsisResult?.rank_name ?? "N/A"}
• Mô tả cấp độ: ${topsisResult?.level_description ?? "N/A"}

═══════════════════════════════════════
CÂU TRẢ LỜI KHẢO SÁT CHI TIẾT
═══════════════════════════════════════
${answersText}

═══════════════════════════════════════
GIẢI PHÁP CÔNG NGHỆ ĐẶC THÙ NGÀNH
═══════════════════════════════════════
Đã triển khai:
${matchedSolutions || "(Chưa triển khai giải pháp nào)"}

Chưa triển khai:
${unmatchedSolutions || "(Đã triển khai tất cả)"}

═══════════════════════════════════════
YÊU CẦU BÁO CÁO
═══════════════════════════════════════
Hãy tạo báo cáo phân tích gồm các phần sau:

1. **TỔNG QUAN ĐÁNH GIÁ** — Tóm tắt vị thế CĐS hiện tại, điểm nổi bật.

2. **PHÂN TÍCH ĐIỂM MẠNH** — Những lĩnh vực doanh nghiệp đang làm tốt, dựa trên dữ liệu khảo sát cụ thể.

3. **PHÂN TÍCH ĐIỂM YẾU** — Những lĩnh vực cần cải thiện, chỉ rõ gap và rủi ro.

4. **ĐỊNH VỊ CẤP ĐỘ VÀ SO SÁNH** — Giải thích ý nghĩa cấp độ hiện tại, khoảng cách đến cấp độ tiếp theo.

5. **LỘ TRÌNH CHUYỂN ĐỔI SỐ CÁ NHÂN HÓA** — Chiến lược đi qua các cấp độ (Khởi động → Xuất phát → Tăng tốc → Tối ưu → Tinh anh), chia thành:
   - Ngắn hạn (0-6 tháng): Quick wins, hành động triển khai ngay
   - Trung hạn (6-18 tháng): Xây nền tảng, đào tạo, tích hợp
   - Dài hạn (18-36 tháng): Tối ưu hóa, đổi mới mô hình kinh doanh

6. **ĐỀ XUẤT GIẢI PHÁP CỤ THỂ** — Các giải pháp công nghệ phù hợp với quy mô và ngành nghề, ưu tiên những giải pháp chưa triển khai.

Viết bằng Tiếng Việt, chuyên nghiệp, rõ ràng. Dùng Markdown formatting. Không dùng các ký tự markdown quá đà. Hãy cá nhân hóa nội dung dựa trên dữ liệu thực tế của doanh nghiệp, KHÔNG viết chung chung.`;

  try {
    console.log(`[REPORT GENERATOR] Bắt đầu sinh báo cáo cho doanh nghiệp ${session.enterprise_name}...`);
    const response = await ai.models.generateContent({
      model: report_generator_llm || "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });

    const reportContent = response.text || "";
    if (reportContent.length > 0) {
      await saveAdvisorReport(
        session.id,
        reportContent,
        topsisResult?.dx_level,
        topsisResult?.final_score_100
      );
      console.log(`[REPORT GENERATOR] ✅ Hoàn thành sinh báo cáo (${reportContent.length} ký tự).`);
    } else {
      console.warn("[REPORT GENERATOR] Báo cáo trả về rỗng.");
    }

    return reportContent;
  } catch (error) {
    console.error("[REPORT GENERATOR] Lỗi sinh báo cáo:", error);
    return "";
  }
}

// ============================================================================
// NODE 1: ADVISOR SUPERVISOR NODE (Retrieve + Intent Routing)
// ============================================================================
async function advisorSupervisorNode(state: AdvisorGraphStateT) {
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
    const response = await ai.models.generateContent({
      model: grader_llm,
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

// ============================================================================
// NODE 2: ADVISOR CHAT NODE (Tư vấn dựa trên Báo cáo + Google Search)
// ============================================================================
async function advisorChatNode(state: AdvisorGraphStateT) {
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
    const response = await ai.models.generateContent({
      model: advisor_llm || "gemini-3.1-flash-lite",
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

// ============================================================================
// NODE 3: RAG NODE (Tra cứu văn bản pháp lý)
// ============================================================================
async function ragNode(state: AdvisorGraphStateT) {
  const message = state.message || "";
  const docs = state.docs || [];

  if (!ai) {
    return {
      reply: "Hệ thống đang chạy trong chế độ demo.",
      source: "demo"
    };
  }

  if (docs.length === 0) {
    return {
      reply: "Không tìm thấy tài liệu pháp lý liên quan. Vui lòng thử lại với từ khóa khác.",
      source: "no_docs"
    };
  }

  // Tạo context từ tài liệu đã retrieve ở Supervisor (tránh truy vấn lại)
  const ragContext = docs.map((d: any) => {
    const docTitle = d.metadata?.doc_title || "Không rõ";
    const hierarchyPath = d.metadata?.hierarchy_path || "Không rõ";
    return `Nguồn: ${docTitle} | ${hierarchyPath}\n${d.page_content}`;
  }).join("\n\n---\n\n");

  const ragPrompt = `Bạn là chuyên gia pháp luật Việt Nam về Chuyển đổi số.
Trả lời CHÍNH XÁC, TRÍCH DẪN NGUỒN (văn bản, Điều, Khoản, hierarchy_path).
Chỉ dùng thông tin từ context. Không suy diễn.

Context:
${ragContext}

Câu hỏi: ${message}

Trả lời:`;

  try {
    console.log("[ADVISOR RAG] Kích hoạt tra cứu pháp lý...");
    const response = await ai.models.generateContent({
      model: rag_llm || "gemini-3.1-flash-lite",
      contents: ragPrompt,
      config: { temperature: 0.1 }
    });

    const reply = response.text || "Không thể tổng hợp câu trả lời từ tài liệu pháp lý.";
    console.log(`[ADVISOR RAG] ✅ Phản hồi pháp lý (${reply.length} ký tự).`);

    return {
      reply,
      source: "vector_rag"
    };
  } catch (error) {
    console.error("[ADVISOR RAG ERROR]", error);
    return {
      reply: "Gặp sự cố khi tổng hợp câu trả lời từ tài liệu pháp lý.",
      source: "error"
    };
  }
}

// ============================================================================
// XÂY DỰNG VÀ BIÊN DỊCH ADVISOR GRAPH
// ============================================================================
const advisorWorkflow = new StateGraph(AdvisorGraphState)
  .addNode("AdvisorSupervisor", advisorSupervisorNode)
  .addNode("RAG", ragNode)
  .addNode("AdvisorChat", advisorChatNode)
  .addEdge(START, "AdvisorSupervisor")
  .addConditionalEdges(
    "AdvisorSupervisor",
    (state) => {
      return state.intent === "RAG" ? "RAG" : "AdvisorChat";
    }
  )
  .addEdge("RAG", END)
  .addEdge("AdvisorChat", END);

export const advisorGraph = advisorWorkflow.compile();
