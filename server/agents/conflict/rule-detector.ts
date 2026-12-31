import { ConflictItem, Solution } from "../../types/index.js";
import {
  CLOUD_BASED_SOLUTION_KEYWORDS,
  AI_ANALYTICS_SOLUTION_KEYWORDS,
  BLOCKCHAIN_DATASEC_KEYWORDS,
  CHATBOT_SOLUTION_KEYWORDS,
} from "../../constants/index.js";

/**
 * Phân tích mâu thuẫn theo tập luật tĩnh (Rule-based conflict detection)
 */
export function detectRuleConflicts(
  answers: Record<string, any>,
  industrySols: Solution[],
  selectedSolutions: string[]
): ConflictItem[] {
  const conflicts: ConflictItem[] = [];

  // ============================================================
  // NHÓM 1: Mâu thuẫn Hạ tầng nền tảng vs Giải pháp thực tế
  // ============================================================

  // 1a. Mâu thuẫn Cloud (câu 2.1)
  const cloudAnswer = String(answers["2.1"] || "");
  const hasNoCloud = cloudAnswer.includes("Không sử dụng cloud");
  if (hasNoCloud) {
    const cloudSols = industrySols.filter(s =>
      selectedSolutions.includes(s.code) && (
        CLOUD_BASED_SOLUTION_KEYWORDS.includes(s.code) ||
        s.name.toLowerCase().includes("online") ||
        s.name.toLowerCase().includes("trực tuyến") ||
        s.name.toLowerCase().includes("cloud") ||
        s.name.toLowerCase().includes("lms") ||
        s.name.toLowerCase().includes("pms")
      )
    );
    if (cloudSols.length > 0) {
      const solNames = cloudSols.map(s => s.name).join(", ");
      conflicts.push({
        type: "infrastructure",
        severity: "hard",
        title: "Mâu thuẫn Cloud: Không dùng Cloud nhưng có giải pháp yêu cầu Cloud",
        description: `Câu 2.1 khai báo "Không sử dụng cloud", nhưng doanh nghiệp lại chọn các giải pháp hoạt động hoàn toàn trên nền tảng đám mây: ${solNames}. Những giải pháp này không thể vận hành nếu thiếu hạ tầng Cloud.`,
        affected_questions: ["2.1", "7.1"],
      });
    }

    const cloudStorageSols = industrySols.filter(s =>
      selectedSolutions.includes(s.code) &&
      !cloudSols.some(cs => cs.code === s.code) &&
      (s.name.toLowerCase().includes("email") || s.name.toLowerCase().includes("lưu trữ"))
    );
    if (cloudStorageSols.length > 0) {
      const solNames = cloudStorageSols.map(s => s.name).join(", ");
      conflicts.push({
        type: "infrastructure",
        severity: "hard",
        title: "Mâu thuẫn Cloud: Email doanh nghiệp / Lưu trữ dữ liệu trên Cloud",
        description: `Câu 2.1 khai báo "Không sử dụng cloud", nhưng doanh nghiệp lại chọn: ${solNames}. Các dịch vụ này đòi hỏi hạ tầng Cloud hoặc kết nối Internet ổn định.`,
        affected_questions: ["2.1", "7.1"],
      });
    }
  }

  // 1b. Mâu thuẫn Phân tích Dữ liệu (câu 2.3)
  const analyticsAnswer = String(answers["2.3"] || "");
  const hasNoAnalytics = analyticsAnswer === "Không" || analyticsAnswer.includes("thủ công") || analyticsAnswer.includes("Excel");
  if (hasNoAnalytics) {
    const aiSols = industrySols.filter(s =>
      selectedSolutions.includes(s.code) && (
        AI_ANALYTICS_SOLUTION_KEYWORDS.includes(s.code) ||
        s.name.toLowerCase().includes("dự báo") ||
        s.name.toLowerCase().includes("phân tích") ||
        /\b(ai|ml)\b/i.test(s.name) ||
        s.name.toLowerCase().includes("trí tuệ nhân tạo") ||
        s.name.toLowerCase().includes("học máy") ||
        s.name.toLowerCase().includes("rms") ||
        s.name.toLowerCase().includes("hành vi")
      )
    );
    if (aiSols.length > 0) {
      const solNames = aiSols.map(s => s.name).join(", ");
      conflicts.push({
        type: "infrastructure",
        severity: "hard",
        title: "Mâu thuẫn Phân tích Dữ liệu: Khai báo không dùng AI/Analytics nhưng chọn giải pháp AI",
        description: `Câu 2.3 khai báo không sử dụng công cụ phân tích nâng cao (chỉ dùng thủ công/Excel), nhưng doanh nghiệp lại chọn: ${solNames}. Các giải pháp này đòi hỏi hệ thống phân tích dữ liệu tự động hoặc AI mới vận hành được.`,
        affected_questions: ["2.3", "7.1"],
      });
    }
  }

  // 1c. Mâu thuẫn An toàn thông tin / Cybersecurity (câu 2.4)
  const cyberAnswerRaw = answers["2.4"];
  const cyberAnswers: string[] = Array.isArray(cyberAnswerRaw)
    ? cyberAnswerRaw
    : typeof cyberAnswerRaw === "string"
      ? [cyberAnswerRaw]
      : [];
  const hasWeakCyber = cyberAnswers.length === 0 ||
    (cyberAnswers.length === 1 && (cyberAnswers[0].includes("Không có") || cyberAnswers[0].includes("diệt virus")));
  if (hasWeakCyber) {
    const blockchainSols = industrySols.filter(s =>
      selectedSolutions.includes(s.code) && (
        BLOCKCHAIN_DATASEC_KEYWORDS.includes(s.code) ||
        s.name.toLowerCase().includes("blockchain") ||
        s.name.toLowerCase().includes("data lake")
      )
    );
    if (blockchainSols.length > 0) {
      const solNames = blockchainSols.map(s => s.name).join(", ");
      conflicts.push({
        type: "infrastructure",
        severity: "hard",
        title: "Mâu thuẫn An toàn thông tin: Bảo mật cơ bản nhưng triển khai Blockchain/Data Lake",
        description: `Câu 2.4 khai báo chỉ có biện pháp bảo mật cơ bản, nhưng doanh nghiệp lại chọn: ${solNames}. Công nghệ Blockchain và Data Lake đòi hỏi hạ tầng bảo mật toàn diện để vận hành an toàn.`,
        affected_questions: ["2.4", "7.1"],
      });
    }
  }

  // 1d. Mâu thuẫn Kênh giao tiếp / Chatbot (câu 2.5)
  const channelAnswerRaw = answers["2.5"];
  const channelAnswers: string[] = Array.isArray(channelAnswerRaw)
    ? channelAnswerRaw
    : typeof channelAnswerRaw === "string"
      ? [channelAnswerRaw]
      : [];
  const hasChatbotInChannel = channelAnswers.some(a => a.toLowerCase().includes("chatbot") || a.toLowerCase().includes("tự động"));
  if (!hasChatbotInChannel && channelAnswers.length > 0) {
    const chatbotSols = industrySols.filter(s =>
      selectedSolutions.includes(s.code) && (
        CHATBOT_SOLUTION_KEYWORDS.includes(s.code) ||
        s.name.toLowerCase().includes("chatbot") ||
        s.name.toLowerCase().includes("trợ lý ảo") ||
        s.name.toLowerCase().includes("botchat")
      )
    );
    if (chatbotSols.length > 0) {
      const solNames = chatbotSols.map(s => s.name).join(", ");
      conflicts.push({
        type: "infrastructure",
        severity: "hard",
        title: "Mâu thuẫn Kênh giao tiếp: Không đăng ký kênh chatbot nhưng chọn giải pháp chatbot",
        description: `Câu 2.5 không ghi nhận "Tích hợp chatbot hoặc chăm sóc tự động" trong kênh giao tiếp, nhưng doanh nghiệp lại chọn: ${solNames}. Các giải pháp này cần có kênh tự động hóa chăm sóc khách hàng làm nền tảng.`,
        affected_questions: ["2.5", "7.1"],
      });
    }
  }

  // ============================================================
  // NHÓM 2: Mâu thuẫn Nhận thức - Chiến lược vs Thực thi
  // ============================================================
  const plan32 = String(answers["3.2"] || "");
  const responsible33 = String(answers["3.3"] || "");
  const budget34 = String(answers["3.4"] || "");
  const awareness31 = String(answers["3.1"] || "");
  const readiness52 = String(answers["5.2"] || "");
  const invest43 = String(answers["4.3"] || "");
  const barrier41 = String(answers["4.1"] || "");

  // 2a. Chiến lược rỗng
  const hasStrategy = plan32.includes("Có chiến lược") || plan32.includes("Đang triển khai");
  const hasNoResponsible = responsible33.includes("Không có ai");
  const hasNoBudget = budget34.includes("Không có");
  if (hasStrategy && hasNoResponsible && hasNoBudget) {
    conflicts.push({
      type: "strategy",
      severity: "hard",
      title: "Chiến lược rỗng: Có kế hoạch CĐS nhưng không có người phụ trách và không có ngân sách",
      description: `Câu 3.2 khai báo "${plan32}", nhưng câu 3.3 là "Không có ai phụ trách" và câu 3.4 là "Không có ngân sách riêng". Một chiến lược chuyển đổi số thực sự cần cả người chịu trách nhiệm lẫn ngân sách triển khai.`,
      affected_questions: ["3.2", "3.3", "3.4"],
    });
  } else if (hasStrategy && hasNoResponsible) {
    conflicts.push({
      type: "strategy",
      severity: "hard",
      title: "Chiến lược thiếu người phụ trách",
      description: `Câu 3.2 khai báo "${plan32}", nhưng câu 3.3 là "Không có ai phụ trách CĐS". Không có người chịu trách nhiệm, chiến lược sẽ khó triển khai thực tế.`,
      affected_questions: ["3.2", "3.3"],
    });
  } else if (hasStrategy && hasNoBudget) {
    conflicts.push({
      type: "strategy",
      severity: "hard",
      title: "Chiến lược thiếu ngân sách",
      description: `Câu 3.2 khai báo "${plan32}", nhưng câu 3.4 là "Không có ngân sách riêng". Thiếu nguồn lực tài chính sẽ cản trở việc thực hiện kế hoạch CĐS.`,
      affected_questions: ["3.2", "3.4"],
    });
  }

  // 2b. Sẵn sàng ảo
  const isVeryReady = readiness52.includes("Rất cao");
  const hasLowAwareness = awareness31.includes("Không biết") || awareness31.includes("Biết sơ sơ");
  if (isVeryReady && hasLowAwareness) {
    conflicts.push({
      type: "strategy",
      severity: "hard",
      title: "Sẵn sàng ảo: Tự đánh giá sẵn sàng Rất cao nhưng nhận thức về CĐS còn thấp",
      description: `Câu 5.2 tự đánh giá mức độ sẵn sàng CĐS là "Rất cao", nhưng câu 3.1 về nhận thức lại là "${awareness31}". Mức độ sẵn sàng thực tế cần đi kèm với hiểu biết về lợi ích và quy trình chuyển đổi số.`,
      affected_questions: ["5.2", "3.1"],
    });
  }

  // 2c. Đầu tư mâu thuẫn
  const isReadyToInvest = invest43.includes("Có");
  const barrierIsNotNeeded = barrier41.includes("Không thấy rõ tính cần thiết") || barrier41.includes("Không thấy cần");
  if (isReadyToInvest && barrierIsNotNeeded) {
    conflicts.push({
      type: "strategy",
      severity: "hard",
      title: "Đầu tư mâu thuẫn: Sẵn sàng đầu tư nhưng rào cản lớn nhất lại là \"không thấy cần thiết\"",
      description: `Câu 4.3 cho thấy sẵn sàng đầu tư vào công nghệ số trong 12 tháng tới, nhưng câu 4.1 lại khai báo rào cản lớn nhất là "Không thấy rõ tính cần thiết". Đây là mâu thuẫn giữa ý chí và nhận thức, cần làm rõ động lực đầu tư thực sự.`,
      affected_questions: ["4.3", "4.1"],
    });
  }

  // ============================================================
  // NHÓM 3: Vi phạm phụ thuộc nhân quả (Soft — gợi ý)
  // ============================================================
  for (const solCode of selectedSolutions) {
    const solutionInfo = industrySols.find(s => s.code === solCode);
    if (solutionInfo && solutionInfo.depends_on_code) {
      const depCode = solutionInfo.depends_on_code;
      if (!selectedSolutions.includes(depCode)) {
        const depInfo = industrySols.find(s => s.code === depCode);
        const depName = depInfo ? depInfo.name : depCode;
        const alreadyExists = conflicts.some(
          c => c.type === "dependency" && c.affected_questions.includes(solCode)
        );
        if (!alreadyExists) {
          conflicts.push({
            type: "dependency",
            severity: "soft",
            title: `Gợi ý kiểm tra phụ thuộc: "${solutionInfo.name}"`,
            description: `Giải pháp "${solutionInfo.name}" thường cần "${depName}" làm nền tảng. Tuy nhiên điều này không bắt buộc — nếu doanh nghiệp đã có cách tích hợp khác, bạn có thể bỏ qua gợi ý này.`,
            affected_questions: [solCode, depCode],
          });
        }
      }
    }
  }

  return conflicts;
}
