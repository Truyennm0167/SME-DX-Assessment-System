import { Request, Response } from "express";
import { ai } from "../config/index.js";
import { isExclusiveNoneOption } from "../constants/index.js";
import { getSession, saveSession, getAdvisorReport } from "../repositories/index.js";
import { agentGraph } from "../agents/survey/graph.js";
import { advisorGraph } from "../agents/advisor/graph.js";

export async function handleChat(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const session = await getSession(id);
    if (!session) {
      return res.status(404).json({ error: "Không tìm thấy phiên khảo sát tương thích." });
    }

    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Tin nhắn gửi đi không được rỗng." });
    }

    // 1. Lưu tin nhắn của user vào hội thoại
    session.chatHistory.push({ role: "user", content: message });

    // 2. Kiểm tra Gemini API
    if (!ai) {
      const fallbackReply = `[HỆ THỐNG TRONG CHẾ ĐỘ DEMO] Cảm ơn thông tin phản hồi từ bên mình: "${message}". Tôi đã ghi nhận nội dung trao đổi này để lưu trữ và phân tích.\n\n*Mách nhỏ cho lập trình viên:* Bạn đang chạy ứng dụng cục bộ ở chế độ Demo (không có API Key). Để kết nối và trò chuyện tương tác trực tuyến với Trợ lý AI thực tế, vui lòng tạo tệp tin \`.env\` tại thư mục gốc của dự án và điền mã khóa \`GEMINI_API_KEY="MÃ_API_KEY_CỦA_BẠN"\`.`;
      session.chatHistory.push({ role: "assistant", content: fallbackReply });
      await saveSession(session);
      return res.json({ session, reply: fallbackReply });
    }

    // ======================================================================
    // BRANCHING: Chọn Agent Graph dựa trên trạng thái session
    // ======================================================================
    if (session.status === "completed") {
      // ===== CHẾ ĐỘ TƯ VẤN (ADVISOR) =====
      try {
        const report = await getAdvisorReport(session.id);

        const advisorState: any = {
          session: session,
          message: message,
          reply: "",
          advisor_report: report?.report_content || "Báo cáo phân tích đang được hệ thống xử lý và sẽ sẵn sàng trong giây lát. Vui lòng hỏi lại sau.",
          docs: [],
          intent: "",
          grade: "",
          source: "",
        };

        console.log(`[CHAT] Session ${session.id} đã completed → Chuyển sang Advisor Graph`);
        const finalState: any = await advisorGraph.invoke(advisorState);

        const reply = finalState.reply || "Tôi sẵn sàng tư vấn chuyển đổi số cho doanh nghiệp bạn. Hãy đặt câu hỏi nhé!";

        session.chatHistory.push({ role: "assistant", content: reply });
        await saveSession(session);

        return res.json({
          session,
          reply,
          source: finalState.source || "advisor",
          mode: "advisor",
        });
      } catch (error: any) {
        console.error("[ADVISOR GRAPH ERROR]", error);
        const errReply = `Xin lỗi, có sự cố nhỏ khi xử lý tư vấn. Vui lòng thử lại. Chi tiết: ${error.message}`;
        session.chatHistory.push({ role: "assistant", content: errReply });
        await saveSession(session);
        return res.json({ session, reply: errReply, mode: "advisor" });
      }
    } else {
      // ===== CHẾ ĐỘ KHẢO SÁT (SURVEY) =====
      try {
        const initialState: any = {
          session: session,
          message: message,
          reply: "",
          extracted_slots: [],
          detected_industry_id: null,
          solutions_detected: [],
          cross_validation_question: null
        };

        const finalState: any = await agentGraph.invoke(initialState);

        // Đồng bộ các slots đã được trích xuất vào câu trả lời của Session
        if (finalState.extracted_slots && Array.isArray(finalState.extracted_slots)) {
          for (const slot of finalState.extracted_slots) {
            try {
              if (slot.question_id && slot.value !== undefined) {
                const qId = slot.question_id;
                const isMulti = ["2.1", "2.4", "2.5", "4.1", "4.2", "5.1"].includes(qId);

                if (!isMulti) {
                  // Câu hỏi chọn 1 (Radio): Ghi đè trực tiếp giá trị mới (cho phép sửa/đính chính)
                  session.answers[qId] = typeof slot.value === "string" ? slot.value.trim() : slot.value;
                } else {
                  // Câu hỏi chọn nhiều (Checkbox)
                  const existing = session.answers[qId];
                  const existingVals: string[] = Array.isArray(existing)
                    ? existing
                    : typeof existing === "string" && existing
                      ? existing.split(/\s*,\s*/).map((v: string) => v.trim())
                      : [];

                  const newVals = Array.isArray(slot.value)
                    ? slot.value.map(String)
                    : String(slot.value).split(/\s*,\s*/).map((v: string) => v.trim());

                  let merged: string[];
                  const hasExclusiveInNew = newVals.some((v: string) => isExclusiveNoneOption(qId, v));

                  if (hasExclusiveInNew) {
                    merged = newVals.filter((v: string) => isExclusiveNoneOption(qId, v));
                  } else {
                    const filteredExisting = existingVals.filter((v: string) => !isExclusiveNoneOption(qId, v));
                    merged = Array.from(new Set([...filteredExisting, ...newVals]));
                  }
                  session.answers[qId] = merged.length === 1 ? merged[0] : merged;
                }
              }

              if (finalState.detected_industry_id) {
                session.industry_id = finalState.detected_industry_id;
              }

              if (finalState.solutions_detected && finalState.solutions_detected.length > 0) {
                const prevSols = session.answers["7.1"] || [];
                const mergedSols = Array.from(new Set([...prevSols, ...finalState.solutions_detected]));
                session.answers["7.1"] = mergedSols;
              }
            } catch (slotError) {
              console.error("[SLOT PROCESSING ERROR]", slotError);
            }
          }
        }

        const reply = finalState.reply || "Tôi đã nhận được thông tin, hãy tiếp tục trao đổi nhé.";

        session.chatHistory.push({ role: "assistant", content: reply });
        await saveSession(session);

        return res.json({
          session,
          reply,
          extracted: finalState.extracted_slots || [],
          detected_industry: finalState.detected_industry_id || null,
          detected_solutions: finalState.solutions_detected || [],
          suggested_options: finalState.suggested_options || [],
          mode: "survey",
        });
      } catch (error: any) {
        console.error("[LANGGRAPH ORCHESTRATION CHAT ERROR]", error);
        const errReply = `Có một lỗi nhỏ khi kết nối phân tích câu chat của bạn thông qua LangGraph. Tuy nhiên, bạn hoàn toàn có thể tiếp tục tích tay vào các mốc câu hỏi bên phải nhé! Chi tiết: ${error.message}`;
        session.chatHistory.push({ role: "assistant", content: errReply });
        await saveSession(session);
        return res.json({ session, reply: errReply, mode: "survey" });
      }
    }
  } catch (error: any) {
    console.error("[ROUTE ERROR]", error);
    return res.status(500).json({
      error: "Đã xảy ra lỗi hệ thống",
      details: error.message
    });
  }
}
