import { ConflictItem } from "../../types/index.js";
import { getSolutionsForIndustry } from "../../constants/index.js";
import { detectRuleConflicts } from "./rule-detector.js";
import { detectLlmConflicts } from "./llm-detector.js";

/**
 * conflictNode — Phân tích mâu thuẫn toàn diện khi người dùng chuẩn bị hoàn thành khảo sát.
 * Kết hợp Rule-based engine + LLM contextual engine.
 *
 * @param answers     Câu trả lời khảo sát hiện tại (session.answers)
 * @param chatHistory Lịch sử trò chuyện (session.chatHistory)
 * @param industryId  ID ngành hẹp hiện tại
 * @returns           Mảng ConflictItem phát hiện được
 */
export async function conflictNode(
  answers: Record<string, any>,
  chatHistory: { role: string; content: string }[],
  industryId: number
): Promise<ConflictItem[]> {
  const selectedSolutions: string[] = Array.isArray(answers["7.1"]) ? answers["7.1"] : [];
  const industrySols = getSolutionsForIndustry(industryId);

  // 1. Phân tích mâu thuẫn theo quy tắc (Rule-based)
  const ruleConflicts = detectRuleConflicts(answers, industrySols, selectedSolutions);

  // 2. Phân tích bổ sung bằng LLM từ lịch sử chat
  const llmConflicts = await detectLlmConflicts(
    answers,
    chatHistory,
    industrySols,
    selectedSolutions,
    ruleConflicts
  );

  const allConflicts = [...ruleConflicts, ...llmConflicts];

  console.log(
    `[CONFLICT NODE] Phát hiện ${allConflicts.length} mâu thuẫn (${allConflicts.filter(c => c.severity === "hard").length} nghiêm trọng, ${allConflicts.filter(c => c.severity === "soft").length} gợi ý)`
  );

  return allConflicts;
}
