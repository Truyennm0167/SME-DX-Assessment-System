import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { Type } from "@google/genai";
import { ai } from "./gemini.js";
import { getSolutionsForIndustry, GROUP_QUESTIONS } from "./constants.js";
import { fileURLToPath } from "url";
import path from "path";
import { execFileSync } from "child_process";
import { exit } from "process";
import dotenv from "dotenv";
dotenv.config();

const supervisor_llm = process.env.SUPERVISOR_LLM;
const grader_llm = process.env.GRADER_LLM;
const search_grounding_llm = process.env.SEARCH_GROUNDING_LLM;
const rag_llm = process.env.RAG_LLM;
const survey_llm = process.env.SURVEY_LLM;


// Tương thích cả ES Module (khi chạy dev với tsx) và CommonJS (khi esbuild đóng gói)
let currentDir = "";
try {
  currentDir = path.dirname(fileURLToPath(import.meta.url));
} catch (e) {
  currentDir = __dirname;
}

// Khai báo cấu trúc Annotation của LangGraph sử dụng Root mới
export const GraphState = Annotation.Root({
  // Legacy fields for server.ts compatibility
  session: Annotation<any>(),
  message: Annotation<string>(),
  reply: Annotation<string>(),
  extracted_slots: Annotation<any[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  detected_industry_id: Annotation<number | null>({
    reducer: (a, b) => b ?? a,
    default: () => null
  }),
  solutions_detected: Annotation<string[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  cross_validation_question: Annotation<string | null>({
    reducer: (a, b) => b ?? a,
    default: () => null
  }),

  // Fields from temp/main.ipynb architecture
  question: Annotation<string>(),
  docs: Annotation<any[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  grade: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  answer: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  source: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  survey_responses: Annotation<Record<string, string>>({
    reducer: (a, b) => ({ ...a, ...b }),
    default: () => ({})
  }),
  next_question_id: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
  suggested_options: Annotation<string[]>({
    reducer: (a, b) => b ?? a,
    default: () => []
  }),
  intent: Annotation<string>({
    reducer: (a, b) => b ?? a,
    default: () => ""
  }),
});

export type GraphStateT = typeof GraphState.State;

// NODE 1: Supervisor Node (Router)
export async function supervisorNode(state: GraphStateT) {
  const session = state.session;
  const message = state.message || state.question || "";

  if (!ai) {
    console.warn("[SUPERVISOR] Chạy chế độ demo, mặc định chuyển SURVEY");
    return { intent: "SURVEY" };
  }

  const prompt = `
    Lịch sử cuộc trò chuyện gần dưới dạng bối cảnh:
    ${JSON.stringify(session.chatHistory.slice(-4))}
    
    Phân loại intent của người dùng:
    Câu hỏi: ${message}

    Chỉ trả lời bằng **RAG_SEARCH** hoặc **SURVEY**:
    - RAG_SEARCH nếu là hỏi đáp, tra cứu pháp lý, khái niệm, quyết định...
    - SURVEY nếu là trả lời khảo sát (quy mô, doanh thu, công nghệ đang dùng...)`;

  try {
    console.log("[SUPERVISOR] Kích hoạt Supervisor...")
    const response = await ai.models.generateContent({
      model: supervisor_llm,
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

// NODE 2: RAG_SearchGrounding Node
export async function ragSearchGroundingNode(state: GraphStateT) {
  if (state["intent"] == "ERROR") {
    return state;
  }

  const message = state.message || state.question || "";

  if (!ai) {
    return {
      reply: "Hệ thống đang chạy trong chế độ demo.",
      answer: "Hệ thống đang chạy trong chế độ demo."
    };
  }

  // 1. Gọi retrieve.py bằng Python để truy xuất Chroma VectorStore cục bộ và Rerank bằng Flashrank
  let docs: any[] = [];
  try {
    const pythonScript = path.join(currentDir, "retrieve.py");
    const stdout = execFileSync("python", [pythonScript, message], { encoding: "utf-8" });
    docs = JSON.parse(stdout.trim());
    console.log(`[RAG SEARCH] Đã tìm và xếp hạng ${docs.length} tài liệu phù hợp.`);
    console.log('Retrieval documents:', docs.slice(0, 3));
  } catch (error) {
    console.error("[RAG SEARCH ERROR] Triệu gọi retrieve.py thất bại:", error);
    state["intent"] = "ERROR";
    return state;
  }

  // 2. Chuẩn bị bối cảnh chấm điểm
  const context = docs.length > 0
    ? docs.map(d => d.page_content).join("\n\n---\n\n")
    : "Không có tài liệu";
  // console.log('Context: ', context);
  // console.log('Question: ', message);

  const graderPrompt = `Bạn là chuyên gia đánh giá tài liệu pháp luật.
Đánh giá xem các tài liệu được cung cấp có đủ thông tin để trả lời câu hỏi một cách CHÍNH XÁC và ĐẦY ĐỦ không?

Câu hỏi: ${message}

Tài liệu:
${context}

Trả lời chỉ bằng **YES** hoặc **NO**.   
- YES nếu có đủ thông tin chính xác.
- NO nếu thiếu thông tin, mơ hồ, hoặc không liên quan trực tiếp.`;

  let grade = "NO";
  try {
    console.log("[RAG NODE] Kích hoạt Grader...")
    const response = await ai.models.generateContent({
      model: grader_llm,
      contents: graderPrompt,
      config: {
        temperature: 0.0,
      }
    });
    const score = response.text ? response.text.toUpperCase() : "NO";
    grade = score.includes("YES") ? "YES" : "NO";
    console.log(`📊 Grader đánh giá tài liệu: ${grade}`);
    // process.exit()

  } catch (error) {
    console.error("[RAG GRADER ERROR]", error);
    grade = "ERROR";
  }

  let reply = "";
  let source = "";

  // 3. Xử lý Grounding/RAG tương ứng
  if (grade === "ERROR") {
    reply = "Gặp sự cố khi thực hiện tra cứu thông tin.";
    return state;
  } else if (grade === "NO") {
    console.log("🔍 Grader đánh giá thiếu thông tin. Bật Grounding với Google Search...");
    const searchPrompt = `Trả lời câu hỏi sau một cách chính xác. Sử dụng thông tin từ Google Search khi cần:\n\nCâu hỏi: ${message}`;
    try {
      const response = await ai.models.generateContent({
        model: search_grounding_llm,
        contents: searchPrompt,
        config: {
          temperature: 0,
          tools: [{ googleSearch: {} }]
        }
      });
      reply = response.text || "Không tìm thấy thông tin trên Google Search.";
      source = "google_grounding";
    } catch (error) {
      console.error("[RAG GROUNDING ERROR]", error);
      reply = "Gặp sự cố khi thực hiện tra cứu thông tin trên Internet.";
      source = "error";
    }
  } else {
    console.log("📊 Grader đánh giá đủ thông tin. Bật RAG...");
    const ragContext = docs.map(d => {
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
      const response = await ai.models.generateContent({
        model: rag_llm,
        contents: ragPrompt,
        config: {
          temperature: 0.1,
        }
      });
      reply = response.text || "";
      source = "vector_rag";
    } catch (error) {
      console.error("[RAG SYNTHESIZE ERROR]", error);
      reply = "Gặp sự cố khi tổng hợp câu trả lời từ tài liệu pháp lý.";
      source = "error";
    }
  }

  return {
    reply: reply,
    answer: reply,
    docs: docs,
    grade: grade,
    source: source,
  };
}

// NODE 3: Survey Node
export async function surveyNode(state: GraphStateT) {
  if (state["intent"] == "ERROR") {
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

  const currentIndustryId = state.detected_industry_id || session?.industry_id || 1;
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

  const prompt = `Bạn là trợ lý khảo sát chuyển đổi số theo Quyết định 1567.
Người dùng: ${message}

Trạng thái khảo sát hiện tại của doanh nghiệp: ${JSON.stringify(cleanResponses)}
Lịch sử cuộc trò chuyện gần dưới dạng bối cảnh:
${JSON.stringify(session.chatHistory.slice(-4))}

Danh sách câu hỏi khảo sát:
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
Trong đó: Câu 2.1, 2.4, 2.5, 4.1, 4.2, 5.1 là những câu dạng check box được chọn nhiều đáp án. Các câu còn lại là dạng radio button, chỉ chọn 1 đáp án.

Đồng thời, đối với đặc thù liên kết công nghệ của ngành hẹp hiện tại (Ngành ID: ${currentIndustryId}), hãy phát hiện xem người dùng có nhắc đến việc đã trang bị hoặc đang sử dụng các giải pháp phần mềm sau đây không:
${activeSolutionsString}

Hãy:
1. Bóc tách thông tin dựa theo danh sách câu hỏi và cập nhật vào survey_responses_delta.
2. Xác định next_question_id (ID câu hỏi tiếp theo, nếu đã xong hoặc đầy đủ thì trả về "DONE").
3. Sinh 2-3 gợi ý trả lời cá nhân hóa ngắn gọn, gần gũi theo ngành nghề và quy mô.
4. Phát hiện xem người dùng có nhắc đến việc đã trang bị hoặc đang sử dụng các giải pháp phần mềm chuyên ngành ở trên hay không. Trích xuất mã giải pháp vào solutions_detected.
5. Xác định xem người dùng có muốn chuyển sang một ngành cụ thể (từ 1 đến 25) không. Trích xuất ID ngành đó vào detected_industry_id, nếu không có thì trả về null.

Trả về kết quả JSON chứa chính xác:
- "survey_responses_delta": Đối tượng chứa cặp khóa-trị (question_id: value) các thông tin khảo sát mới bóc tách được.
- "next_question_id": Chuỗi câu hỏi khảo sát tiếp theo cần hỏi (VD: '1.2' hoặc 'DONE').
- "suggested_options": Mảng 2-3 gợi ý trả lời ngắn gọn, gần gũi.
- "explanation_or_query": Lời giải thích ngắn hoặc câu hỏi làm rõ/dẫn dắt khéo léo để hỏi tiếp tiêu chí tiếp theo.
- "solutions_detected": Mảng các chuỗi mã giải pháp chuyên ngành phát hiện được.
- "detected_industry_id": ID ngành nghề mới phát hiện được (nếu có), không thì trả về null.`;

  try {
    console.log("[SURVEY NODE] Kích hoạt Survey Node...")
    const response = await ai.models.generateContent({
      // Use Gemini model that supports Structured JSON output
      model: survey_llm,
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
            },
            detected_industry_id: { type: Type.INTEGER, nullable: true }
          },
          required: ["survey_responses_delta", "next_question_id", "suggested_options", "explanation_or_query", "solutions_detected"]
        }
      }
    });

    // Safely parse the LLM response JSON, tolerating stray characters
    let parsed = {};
    if (response.text) {
      try {
        parsed = JSON.parse(response.text.trim());
      } catch (e) {
        // Attempt to extract the first JSON object from the string
        const match = response.text.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            parsed = JSON.parse(match[0]);
          } catch (e2) {
            console.error('[SURVEY NODE] Failed to parse JSON response', e2);
          }
        } else {
          console.error('[SURVEY NODE] Invalid JSON response', e);
        }
      }
    }
    const delta = parsed.survey_responses_delta || {};
    const solutionsDetected = parsed.solutions_detected || [];
    const detectedIndustryId = parsed.detected_industry_id || null;
    console.log('History: ', JSON.stringify(session.chatHistory.slice(-4)))
    console.log('Delta: ', delta);
    console.log('Solutions Detected: ', solutionsDetected);
    console.log('Detected Industry ID: ', detectedIndustryId);
    console.log('Suggested Options: ', parsed.suggested_options);
    console.log('Explanation or Query: ', parsed.explanation_or_query);
    console.log('Next Question ID: ', parsed.next_question_id);

    // Chuyển đổi delta sang extracted_slots để tương thích ngược với server.ts
    const extracted_slots = Array.isArray(delta) ? delta : Object.entries(delta).map(([key, val]) => ({
      question_id: key,
      value: val
    }));
    console.log('Extracted Slots: ', extracted_slots);


    // Quy trình Kiểm tra Chéo (Cross-Validation)
    const existingSolutions = session?.answers?.["7.1"] || [];
    const allSolutions = Array.from(new Set([...existingSolutions, ...solutionsDetected]));
    const industryId = detectedIndustryId || session?.industry_id || currentIndustryId;
    const industrySols = getSolutionsForIndustry(industryId);
    let crossValidationQuestion: string | null = null;

    for (const solCode of allSolutions) {
      const solutionInfo = industrySols.find(s => s.code === solCode);
      if (solutionInfo && solutionInfo.depends_on_code) {
        const depCode = solutionInfo.depends_on_code;
        if (!allSolutions.includes(depCode)) {
          const depInfo = industrySols.find(s => s.code === depCode);
          const depName = depInfo ? depInfo.name : depCode;
          crossValidationQuestion = `Anh/Chị đã trang bị và sử dụng giải pháp "${solutionInfo.name}", tuy nhiên hệ thống chưa ghi nhận thông tin về giải pháp nền tảng liên kết bắt buộc là "${depName}". Bên mình đã triển khai hay tích hợp "${depName}" chưa ạ?`;
          console.log(`[LANGGRAPH SURVEY] Tìm thấy mâu thuẫn liên kết phụ thuộc: ${solCode} yêu cầu ${depCode}`);
          break;
        }
      }
    }

    let finalReply = parsed.explanation_or_query || "";
    if (crossValidationQuestion) {
      try {
        const blendPrompt = `Bạn là Trợ lý ảo tư vấn chuyển đổi số doanh nghiệp chuẩn quốc gia.
Đang có mâu thuẫn liên kết phụ thuộc công nghệ trong doanh nghiệp này:
"${crossValidationQuestion}"

Hãy viết lại phản hồi sau đây để lồng ghép câu hỏi kiểm tra chéo này một cách tự nhiên và tinh tế nhất, giải thích tại sao hai giải pháp này cần đi kèm nhau:
"${finalReply}"

Trả về kết quả JSON chứa:
"reply": Văn bản phản hồi bằng Tiếng Việt chỉ chu, chuyên sâu, không dùng các ký tự markdown quá đà, xuống dòng phân đoạn rõ ràng để người đọc dễ theo dõi.`;

        const blendRes = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: blendPrompt,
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
        const blendParsed = JSON.parse(blendRes.text ? blendRes.text.trim() : "{}");
        if (blendParsed.reply) {
          finalReply = blendParsed.reply;
        }
      } catch (blendErr) {
        console.error("[SURVEY BLEND ERROR]", blendErr);
        finalReply = `${finalReply}\n\n${crossValidationQuestion}`;
      }
    } else if (parsed.next_question_id === "DONE") {
      finalReply = `Toàn bộ khảo sát đã hoàn tất đầy đủ 100%! Tôi xin chúc mừng nỗ lực của doanh nghiệp mình. Anh/chị vui lòng xem bảng phân tích chi tiết cấp độ và biểu đồ nhện ở giao diện bên cạnh nhé.`;
    }

    return {
      survey_responses: delta,
      extracted_slots: extracted_slots,
      detected_industry_id: detectedIndustryId,
      solutions_detected: solutionsDetected,
      cross_validation_question: crossValidationQuestion,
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
    };
  }
}

// Xây dựng sơ đồ điều phối với StateGraph và định tuyến dựa trên Intent
const workflow = new StateGraph(GraphState)
  .addNode("Supervisor", supervisorNode)
  .addNode("RAG_SearchGrounding", ragSearchGroundingNode)
  .addNode("Survey", surveyNode)
  .addEdge(START, "Supervisor")
  .addConditionalEdges(
    "Supervisor",
    (state) => {
      return state.intent === "RAG_SEARCH" ? "RAG_SearchGrounding" : "Survey";
    }
  )
  .addEdge("RAG_SearchGrounding", END)
  .addEdge("Survey", END);

// Biên dịch đồ thị
export const agentGraph = workflow.compile();
