import { Request, Response } from "express";
import crypto from "crypto";
import { INDUSTRIES, isExclusiveNoneOption } from "../constants/index.js";
import { db } from "../config/index.js";
import { SurveySession, ConflictItem } from "../types/index.js";
import {
  getSession,
  saveSession,
  getAllCompletedSurveyScores,
  saveTopsisScore,
  getCompletedSurveysList,
} from "../repositories/index.js";
import { evaluateAllEnterprises } from "../services/scoring.service.js";
import { generateAdvisorReport } from "../services/advisor.service.js";
import { conflictNode } from "../agents/conflict/conflict-node.js";

// 1. Tạo session mới
export async function startSession(req: Request, res: Response) {
  const { tax_code, company_name, address, main_field, industry_id } = req.body;
  if (!tax_code || !company_name) {
    return res.status(400).json({ error: "Vui lòng nhập mã số thuế và tên doanh nghiệp chính xác." });
  }

  const surveyId = crypto.randomUUID ? crypto.randomUUID() : "session-" + Math.random().toString(36).substr(2, 9);

  let defaultIndustryId = 1;

  if (industry_id && INDUSTRIES.some(ind => ind.id === Number(industry_id))) {
    defaultIndustryId = Number(industry_id);
  } else if (main_field) {
    const matched = INDUSTRIES.find(ind => ind.name.toLowerCase() === main_field.toLowerCase() || ind.name === main_field);
    if (matched) {
      defaultIndustryId = matched.id;
    } else {
      if (main_field.includes("Sản xuất") || main_field.includes("Công nghiệp")) {
        defaultIndustryId = 2;
      } else if (main_field.includes("Nông") || main_field.includes("Thủy")) {
        defaultIndustryId = 16;
      } else if (main_field.includes("Dịch vụ")) {
        defaultIndustryId = 3;
      } else if (main_field.includes("Xây dựng") || main_field.includes("Môi trường")) {
        defaultIndustryId = 6;
      }
    }
  }

  const welcomeText = `Xin chào đại diện doanh nghiệp ${company_name}! Em là Trợ lý ảo tư vấn chuyển đổi số bám sát Quyết định 1567/QĐ-BKHCN. Hãy cùng trò chuyện tự nhiên cùng em hoặc tích chọn trực tiếp bảng câu hỏi động bên phải để tìm ra cấp độ chuyển đổi số chuẩn mực của doanh nghiệp anh/chị nhé.\nĐể hiểu đúng quy mô của doanh nghiệp mình, anh/chị vui lòng chia sẻ số lượng nhân sự hiện tại và doanh thu năm gần nhất của công ty mình là bao nhiêu được không ạ?`;

  const newSession: SurveySession = {
    id: surveyId,
    enterprise_id: "",
    industry_id: defaultIndustryId,
    tax_id: tax_code,
    enterprise_name: company_name,
    address: address || "",
    main_field: main_field || "Bán lẻ",
    status: "in_progress",
    current_group: 1,
    answers: {},
    chatHistory: [
      { role: "assistant", content: welcomeText }
    ]
  };

  await saveSession(newSession);

  return res.json({ session_id: surveyId, session: newSession });
}

// 2. Lấy thông tin session hiện tại
export async function getSessionById(req: Request, res: Response) {
  const { id } = req.params;

  const session = await getSession(id);
  if (!session) {
    return res.status(404).json({ error: "Không tìm thấy phiên khảo sát tương thích." });
  }

  let topsisData = null;
  if (session.status === "completed" && db) {
    try {
      const { data: surveyData } = await db
        .from("surveys")
        .select("topsis_score, dx_level, raw_score")
        .eq("id", session.id)
        .maybeSingle();

      if (surveyData) {
        const dxLevels = [
          "Cấp 1: Khởi động",
          "Cấp 2: Xuất phát",
          "Cấp 3: Tăng tốc",
          "Cấp 4: Tối ưu",
          "Cấp 5: Tinh anh"
        ];
        const dxDescriptions = [
          "Doanh nghiệp chưa áp dụng công nghệ số trong hoạt động cốt lõi, nhận thức chuyển đổi số còn hạn chế.",
          "Doanh nghiệp bắt đầu thay thế quy trình thủ công, số hoá dữ liệu, sử dụng công cụ vận hành để tăng hiệu quả công việc.",
          "Doanh nghiệp có các hệ thống số được tích hợp ở mức cơ bản, quy trình được tự động hoá một phần.",
          "Doanh nghiệp sử dụng dữ liệu để ra quyết định, tối ưu hoạt động và mô hình kinh doanh.",
          "Doanh nghiệp có mô hình số toàn diện, tổ chức linh hoạt, có năng lực đổi mới liên tục."
        ];

        const lvlIdx = (surveyData.dx_level ? surveyData.dx_level - 1 : 0);

        const allEnterprises = await getAllCompletedSurveyScores();
        const currentEnterprise = allEnterprises.find(e => e.survey_id === session.id);

        let g2_score = 0;
        let g3_score = 0;
        let g7_score = 0;

        if (currentEnterprise) {
          const q3Keys = ["3.1", "3.2", "3.3", "3.4"];
          let sumG3 = 0;
          for (const k of q3Keys) sumG3 += currentEnterprise.scores[k] || 0;
          g3_score = Math.min(1.0, sumG3 / 14.0);

          const q2Keys = ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"];
          let sumG2 = 0;
          for (const k of q2Keys) sumG2 += currentEnterprise.scores[k] || 0;
          g2_score = Math.min(1.0, sumG2 / 43.0);

          g7_score = currentEnterprise.g7 || 0;
        }

        topsisData = {
          topsisScore: surveyData.topsis_score || 0,
          dxLevel: dxLevels[lvlIdx] || "Cấp 1: Khởi động",
          dxDescription: dxDescriptions[lvlIdx] || dxDescriptions[0],
          g2: g2_score,
          g3: g3_score,
          g7: g7_score
        };
      }
    } catch (err) {
      console.error("Lỗi lấy thông tin TOPSIS khôi phục:", err);
    }
  }

  return res.json({ session, topsis: topsisData });
}

// 3. Cập nhật câu trả lời thủ công từ live form
export async function updateResponse(req: Request, res: Response) {
  const { id } = req.params;

  const session = await getSession(id);
  if (!session) {
    return res.status(404).json({ error: "Không tìm thấy phiên khảo sát tương thích." });
  }

  if (session.status === "completed") {
    return res.status(400).json({ error: "Khảo sát đã hoàn thành, không thể chỉnh sửa đáp án." });
  }

  const { question_id, value, industry_id, main_field } = req.body;

  if (industry_id !== undefined) {
    session.industry_id = industry_id;
  }

  if (main_field !== undefined) {
    session.main_field = main_field;
  }

  if (question_id) {
    let cleanValue = value;
    if (Array.isArray(value) && value.length > 0) {
      const lastItem = value[value.length - 1];
      if (isExclusiveNoneOption(question_id, lastItem)) {
        cleanValue = [lastItem];
      } else {
        cleanValue = value.filter((v: string) => !isExclusiveNoneOption(question_id, v));
      }
    }
    session.answers[question_id] = cleanValue;
    const mainNum = parseFloat(question_id);
    if (mainNum >= 1 && mainNum < 8) {
      session.current_group = Math.floor(mainNum);
    }
  }

  await saveSession(session);

  return res.json({
    status: "success",
    session
  });
}

// 4. Kiểm tra mâu thuẫn trước khi hoàn thành (Conflict Node)
export async function checkConflicts(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const session = await getSession(id);
    if (!session) {
      return res.status(404).json({ error: "Không tìm thấy phiên khảo sát tương thích." });
    }

    if (session.status === "completed") {
      return res.status(400).json({ error: "Khảo sát đã hoàn thành." });
    }

    const { answers } = req.body || {};
    const mergedAnswers = answers && typeof answers === "object"
      ? { ...session.answers, ...answers }
      : { ...session.answers };

    const industryId = session.industry_id || 1;
    console.log(`[CHECK-CONFLICTS] Bắt đầu phân tích mâu thuẫn cho session ${id}, ngành ${industryId}`);
    const conflicts: ConflictItem[] = await conflictNode(
      mergedAnswers,
      session.chatHistory || [],
      industryId
    );

    const hardConflicts = conflicts.filter(c => c.severity === "hard");
    const has_conflicts = hardConflicts.length > 0;

    console.log(`[CHECK-CONFLICTS] Kết quả: ${conflicts.length} mâu thuẫn (${hardConflicts.length} nghiêm trọng)`);

    return res.json({
      has_conflicts,
      conflicts,
      hard_conflicts_count: hardConflicts.length,
      soft_conflicts_count: conflicts.filter(c => c.severity === "soft").length,
    });
  } catch (error: any) {
    console.error("[CHECK-CONFLICTS ERROR]", error);
    return res.status(500).json({
      error: "Đã xảy ra lỗi khi kiểm tra mâu thuẫn",
      details: error.message
    });
  }
}

// 5. Hoàn thành khảo sát và tính điểm TOPSIS chung cuộc
export async function completeSurvey(req: Request, res: Response) {
  const { id } = req.params;

  try {
    const session = await getSession(id);
    if (!session) {
      return res.status(404).json({ error: "Không tìm thấy phiên khảo sát tương thích." });
    }

    const { answers } = req.body || {};
    if (answers && typeof answers === "object") {
      session.answers = { ...session.answers, ...answers };
    }

    session.status = "completed";
    await saveSession(session);

    const allEnterprises = await getAllCompletedSurveyScores();

    if (allEnterprises.length === 0) {
      return res.status(400).json({ error: "Không có dữ liệu doanh nghiệp nào để tính toán TOPSIS." });
    }

    const allResults = evaluateAllEnterprises(allEnterprises);
    const currentResult = allResults.get(session.id);
    if (currentResult) {
      const dxLevelMap: Record<string, number> = {
        "Khởi động": 1, "Xuất phát": 2, "Tăng tốc": 3, "Tối ưu": 4, "Tinh anh": 5
      };
      const dxLevelNum = dxLevelMap[currentResult.rank_name] || 1;
      await saveTopsisScore(
        session.id,
        currentResult.closeness_score,
        currentResult.final_score_100,
        dxLevelNum
      );
    }

    const currentEnterprise = allEnterprises.find(e => e.survey_id === session.id);
    let g2_score = 0;
    let g3_score = 0;
    let g7_score = 0;

    if (currentEnterprise) {
      const q3Keys = ["3.1", "3.2", "3.3", "3.4"];
      let sumG3 = 0;
      for (const k of q3Keys) sumG3 += currentEnterprise.scores[k] || 0;
      g3_score = Math.min(1.0, sumG3 / 14.0);

      const q2Keys = ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"];
      let sumG2 = 0;
      for (const k of q2Keys) sumG2 += currentEnterprise.scores[k] || 0;
      g2_score = Math.min(1.0, sumG2 / 43.0);

      g7_score = currentEnterprise.g7 || 0;
    }

    if (currentResult) {
      generateAdvisorReport(session, currentResult).catch(err => {
        console.error("[ADVISOR REPORT] Lỗi sinh báo cáo ngầm:", err);
      });
    }

    return res.json({
      status: "completed",
      session,
      topsis: currentResult || null,
      g2: g2_score,
      g3: g3_score,
      g7: g7_score,
      total_enterprises: allEnterprises.length
    });
  } catch (error: any) {
    console.error("[COMPLETE ERROR]", error);
    return res.status(500).json({
      error: "Đã xảy ra lỗi khi tính điểm TOPSIS",
      details: error.message
    });
  }
}

// 6. Lấy danh sách session đã hoàn thành
export async function getCompletedSessions(req: Request, res: Response) {
  try {
    const list = await getCompletedSurveysList();
    return res.json({ sessions: list });
  } catch (error: any) {
    console.error("Lỗi lấy danh sách completed-sessions:", error);
    return res.status(500).json({ error: error.message });
  }
}
