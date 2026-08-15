import { Type } from "@google/genai";
import { ai, ENV, generateContentWithFallback } from "../../config/index.js";
import { ConflictItem, Solution } from "../../types/index.js";
import { QUESTION_LABEL_MAP } from "../../constants/index.js";

/**
 * Phân tích mâu thuẫn nâng cao bằng LLM từ lịch sử hội thoại
 * CHỈ phát hiện mâu thuẫn TRỰC TIẾP giữa lời khai trong chat và đáp án trên form.
 */
export async function detectLlmConflicts(
  answers: Record<string, any>,
  chatHistory: { role: string; content: string }[],
  industrySols: Solution[],
  selectedSolutions: string[],
  existingConflicts: ConflictItem[]
): Promise<ConflictItem[]> {
  if (!ai || chatHistory.length < 4) {
    return [];
  }

  const additionalConflicts: ConflictItem[] = [];

  try {
    const recentHistory = chatHistory
      .slice(-10)
      .map(h => `${h.role === "user" ? "Người dùng" : "Trợ lý"}: ${h.content}`)
      .join("\n");

    // Format survey answers thành dạng LLM dễ hiểu (có nhãn câu hỏi)
    const surveyLines: string[] = [];
    for (const [qId, val] of Object.entries(answers)) {
      if (qId.startsWith("_") || qId === "7.1") continue;
      const label = QUESTION_LABEL_MAP[qId] || `Câu ${qId}`;
      const displayVal = Array.isArray(val)
        ? val.join(", ")
        : val !== null && val !== undefined
          ? String(val)
          : "(chưa trả lời)";
      surveyLines.push(`- ${label}: ${displayVal}`);
    }
    const surveySnapshot = surveyLines.join("\n") || "(Chưa có câu trả lời nào)";

    const selectedSolNames = selectedSolutions
      .map(code => industrySols.find(s => s.code === code)?.name || code)
      .join(", ");

    const llmPrompt = `Bạn là chuyên gia kiểm soát chất lượng dữ liệu khảo sát chuyển đổi số.
Nhiệm vụ DUY NHẤT của bạn: Tìm các mâu thuẫn TRỰC TIẾP và KHÔNG THỂ GIẢI THÍCH ĐƯỢC giữa lời khai của người dùng trong chat và kết quả đáp án trên form khảo sát.

===== TIÊU CHÍ MÂU THUẪN (CHỈ BÁO CÁO KHI THỎA MÃN TẤT CẢ) =====
1. Người dùng NÓI RÕ RÀNG trong chat một thông tin CỤ THỂ (ví dụ: "bên mình có 4 người", "không dùng máy tính").
2. Thông tin đó TRỰC TIẾP MÂU THUẪN với đáp án trên form (ví dụ: form tick ">200 người", form tick "có dùng cloud").
3. HAI THÔNG TIN NÀY KHÔNG THỂ CÙNG ĐÚNG trong mọi trường hợp.

===== CÁC TÌNH HUỐNG KHÔNG PHẢI MÂU THUẪN (TUYỆT ĐỐI KHÔNG BÁO CÁO) =====
- DN nhỏ <10 người nhưng có bộ phận IT / người phụ trách IT → HỢP LÝ (1 người IT kiêm nhiệm vẫn là "có IT phụ trách")
- DN đã dùng Cloud nhưng vẫn chọn thêm giải pháp Cloud mới → HỢP LÝ (muốn mở rộng/nâng cấp)
- Có IT phụ trách nhưng vẫn thiếu nhân lực chuyên trách → HỢP LÝ (có người nhưng chưa đủ, quá tải)
- Doanh thu thấp nhưng vẫn đầu tư công nghệ → HỢP LÝ (DN nhỏ vẫn có thể ưu tiên CĐS)
- Nhận thức CĐS chưa cao nhưng vẫn sẵn sàng đầu tư → HỢP LÝ (có thể đang được tư vấn)
- Chọn nhiều giải pháp dù quy mô nhỏ → HỢP LÝ (đó là mong muốn tương lai)
- Rào cản nhiều nhưng vẫn muốn CĐS → HỢP LÝ (biết khó nhưng vẫn quyết tâm)
- Đáp án trùng lặp hoặc có vẻ bị gán nhầm giữa các câu → ĐÂY LÀ LỖI HỆ THỐNG, KHÔNG BÁO CÁO
- Giải pháp đã chọn "trùng" với hạ tầng hiện có → ĐÂY LÀ CHỒNG CHÉO, KHÔNG PHẢI MÂU THUẪN
- Bất kỳ suy luận "thường thì DN nhỏ không nên..." → ĐÂY LÀ Ý KIẾN CÁ NHÂN, KHÔNG PHẢI MÂU THUẪN

===== VÍ DỤ MÂU THUẪN THỰC SỰ =====
- Chat: "Bên mình chỉ có 4 người" → Form: "Từ 200 người trở lên" (CON SỐ TRỰC TIẾP XUNG ĐỘT)
- Chat: "Chưa bao giờ dùng máy tính" → Form: "Hoàn toàn tự động hóa" (PHỦ NHẬN TRỰC TIẾP)
- Chat: "Không bán lẻ, chỉ đấu thầu B2B" → Form: "Kênh bán hàng: App di động bán lẻ" (MÔ HÌNH XUNG ĐỘT)
- Chat: "Rất mong được hỗ trợ vốn" → Form: "Không cần hỗ trợ gì" (NGUYỆN VỌNG ĐỐI LẬP)

KẾT QUẢ KHẢO SÁT:
${surveySnapshot}

GIẢI PHÁP ĐÃ CHỌN (Phụ lục 3):
${selectedSolNames || "Chưa chọn giải pháp nào"}

LỊCH SỬ CHAT GẦN ĐÂY (nguồn chính để đối chiếu):
${recentHistory}

MÂU THUẪN ĐÃ PHÁT HIỆN BỞI RULE-BASED (không liệt kê lại):
${existingConflicts.map(c => c.title).join("\n") || "Không có"}

CHỈ báo cáo mâu thuẫn khi BẠN CHẮC CHẮN 100% rằng hai thông tin KHÔNG THỂ CÙNG ĐÚNG.
Nếu bạn chỉ "nghi ngờ" hoặc "cảm thấy bất thường" → KHÔNG BÁO CÁO, trả về mảng rỗng.
Nếu không tìm thấy mâu thuẫn thực sự → trả về mảng rỗng [].

Trả về JSON:
{
  "additional_conflicts": [
    {
      "title": "Tiêu đề mâu thuẫn ngắn gọn",
      "description": "Trích dẫn CỤ THỂ lời khai trong chat và đáp án trên form để chứng minh mâu thuẫn",
      "affected_questions": ["câu hỏi liên quan"],
      "confidence": "HIGH hoặc MEDIUM"
    }
  ]
}`;

    const llmRes = await generateContentWithFallback({
      model: ENV.CONFLICT_LLM || "gemini-3.1-flash-lite",
      contents: llmPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            additional_conflicts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  affected_questions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  confidence: { type: Type.STRING }
                },
                required: ["title", "description", "affected_questions"]
              }
            }
          },
          required: ["additional_conflicts"]
        },
        temperature: 0.0  // Giảm temperature xuống 0 để giảm sáng tạo, tăng chính xác
      }
    });

    if (llmRes && llmRes.text) {
      const llmParsed = JSON.parse(llmRes.text.trim());
      if (llmParsed.additional_conflicts && Array.isArray(llmParsed.additional_conflicts)) {
        for (const ac of llmParsed.additional_conflicts) {
          if (ac.title && ac.description) {
            // Chỉ giữ lại các mâu thuẫn có confidence HIGH
            const confidence = (ac.confidence || "").toUpperCase();
            if (confidence === "MEDIUM") {
              console.log(`[CONFLICT NODE LLM] Bỏ qua mâu thuẫn confidence MEDIUM: "${ac.title}"`);
              continue;
            }

            additionalConflicts.push({
              type: "strategy",
              severity: "hard",
              title: ac.title,
              description: ac.description,
              affected_questions: ac.affected_questions || [],
            });
          }
        }
      }
    }
  } catch (llmErr) {
    console.error("[CONFLICT NODE LLM ERROR]", llmErr);
  }

  return additionalConflicts;
}
