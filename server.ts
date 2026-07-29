import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

import { INDUSTRIES, getSolutionsForIndustry } from "./server/constants.js";
import { getSession, saveSession, getAllCompletedSurveyScores, saveTopsisScore, getAdvisorReport, db, SESSIONS } from "./server/db.js";
import { ai } from "./server/gemini.js";
import { getScoreForAnswer, calculateG7Score, evaluateAllEnterprises, assignRank, EnterpriseScoreRow } from "./server/scoring.js";
import { agentGraph } from "./server/langgraph.js";
import { advisorGraph, generateAdvisorReport } from "./server/advisor.js";
import { SurveySession, AgentState, ChatMessage } from "./server/types.js";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

const isUuid = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);


// ==========================================
// API ROUTES FOR FRONTEND / BACKEND CORE
// ==========================================

// 1. Tạo session mới
app.post("/api/session/start", async (req, res) => {
  const { tax_code, company_name, address, main_field, industry_id } = req.body;
  if (!tax_code || !company_name) {
    return res.status(400).json({ error: "Vui lòng nhập mã số thuế và tên doanh nghiệp chính xác." });
  }

  // Đổi thành UUID khớp với DB column `id` của bảng `surveys`
  const surveyId = crypto.randomUUID ? crypto.randomUUID() : "session-" + Math.random().toString(36).substr(2, 9);

  // Ánh xạ Lĩnh vực hoạt động chính (main_field) sang một ngành hẹp mặc định hợp lý khởi động
  let defaultIndustryId = 1; // Bán lẻ làm mặc định gốc

  if (industry_id && INDUSTRIES.some(ind => ind.id === Number(industry_id))) {
    defaultIndustryId = Number(industry_id);
  } else if (main_field) {
    const matched = INDUSTRIES.find(ind => ind.name.toLowerCase() === main_field.toLowerCase() || ind.name === main_field);
    if (matched) {
      defaultIndustryId = matched.id;
    } else {
      if (main_field.includes("Sản xuất") || main_field.includes("Công nghiệp")) {
        defaultIndustryId = 2; // Sắt thép (sản xuất tiêu biểu)
      } else if (main_field.includes("Nông") || main_field.includes("Thủy")) {
        defaultIndustryId = 16; // Nông nghiệp
      } else if (main_field.includes("Dịch vụ")) {
        defaultIndustryId = 3; // Du lịch, lữ hành
      } else if (main_field.includes("Xây dựng") || main_field.includes("Môi trường")) {
        defaultIndustryId = 6; // Môi trường
      }
    }
  }

  const welcomeText = `Xin chào đại diện doanh nghiệp ${company_name}! Em là Trợ lý ảo tư vấn chuyển đổi số bám sát Quyết định 1567/QĐ-BKHCN. Hãy cùng trò chuyện tự nhiên cùng em hoặc tích chọn trực tiếp bảng câu hỏi động bên phải để tìm ra cấp độ chuyển đổi số chuẩn mực của doanh nghiệp anh/chị nhé.\nĐể hiểu đúng quy mô của doanh nghiệp mình, anh/chị vui lòng chia sẻ số lượng nhân sự hiện tại và doanh thu năm gần nhất của công ty mình là bao nhiêu được không ạ?`;

  const newSession: SurveySession = {
    id: surveyId,
    enterprise_id: "", // Sẽ được sinh tự động và cập nhật khi saveSession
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

  res.json({ session_id: surveyId, session: newSession });
});

// 1b. Tra cứu mã số thuế doanh nghiệp (API Proxy tới VietQR)
app.get("/api/tax-lookup/:taxCode", async (req, res) => {
  const { taxCode } = req.params;
  if (!taxCode || taxCode.trim().length < 10) {
    return res.status(400).json({ error: "Mã số thuế không hợp lệ. Vui lòng kiểm tra lại." });
  }

  try {
    const response = await fetch(`https://api.vietqr.io/v2/business/${taxCode.trim()}`);
    if (!response.ok) {
      return res.status(response.status).json({ error: "Không tìm thấy dữ liệu hoặc lỗi kết nối cổng VietQR." });
    }
    const result = await response.json();
    return res.json(result);
  } catch (error: any) {
    console.error("Lỗi khi tra cứu mã số thuế qua VietQR:", error);
    return res.status(500).json({ error: error.message || "Lỗi máy chủ trong quá trình tra cứu thông tin doanh nghiệp." });
  }
});

// 2. Lấy danh sách 25 ngành nghề hẹp
app.get("/api/industries", (req, res) => {
  res.json({ status: "ok", industries: INDUSTRIES });
});

// 3. Lấy thông tin phiên hiện tại
app.get("/api/session/:id", async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) {
    return res.status(400).json({ error: "Mã phiên khảo sát không đúng định dạng UUID." });
  }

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
          "Doanh nghiệp chưa có sự áp dụng công nghệ số rõ nét ở các mảng vận hành chủ chốt, nhận thức về lợi ích của sự dịch chuyển mô hình còn khá sơ lược.",
          "Doanh nghiệp đã bắt đầu triển khai một số công cụ số rời rạc hoặc số hóa cơ bản các quy trình nội bộ thiết yếu.",
          "Doanh nghiệp tích hợp sâu rộng các giải pháp số vào quản trị hành chính và chuỗi cung ứng lõi, nâng cấp quy trình vận hành đồng bộ.",
          "Doanh nghiệp tối ưu hóa hoạt động bằng dữ liệu số hóa liên tục, định hình mô hình kinh doanh xoay quanh hiệu năng số tiên tiến.",
          "Doanh nghiệp dẫn đầu về đổi mới công nghệ số, xây dựng hệ sinh thái số toàn diện và tối ưu hóa chuỗi giá trị vượt trội."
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

  res.json({ session, topsis: topsisData });
});

// 3b. Lấy danh sách session đã hoàn thành (dành cho kiểm thử/debug)
app.get("/api/completed-sessions", async (req, res) => {
  if (!db) {
    const list = Object.values(SESSIONS)
      .filter(s => s.status === "completed")
      .map(s => ({
        id: s.id,
        tax_id: s.tax_id,
        enterprise_name: s.enterprise_name,
        topsis_score: 50,
        dx_level: 1,
        created_at: new Date()
      }));
    return res.json({ sessions: list });
  }

  try {
    const { data, error } = await db
      .from("surveys")
      .select(`
        id,
        topsis_score,
        dx_level,
        created_at,
        enterprises (
          tax_id,
          name
        )
      `)
      .eq("status", "completed")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const list = data.map((item: any) => ({
      id: item.id,
      tax_id: item.enterprises?.tax_id || "",
      enterprise_name: item.enterprises?.name || "",
      topsis_score: item.topsis_score,
      dx_level: item.dx_level,
      created_at: item.created_at
    }));

    res.json({ sessions: list });
  } catch (error: any) {
    console.error("Lỗi lấy danh sách completed-sessions:", error);
    res.status(500).json({ error: error.message });
  }
});


// 4. Lấy giải pháp của ngành hẹp đang chọn
app.get("/api/solutions/:industryId", (req, res) => {
  const industryId = parseInt(req.params.industryId, 10);
  res.json({ solutions: getSolutionsForIndustry(industryId) });
});

// 5. Cập nhật câu trả lời thủ công từ live form (không còn tính TOPSIS real-time)
app.post("/api/session/:id/response", async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) {
    return res.status(400).json({ error: "Mã phiên khảo sát không đúng định dạng UUID." });
  }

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
    session.answers[question_id] = value;
  }

  // Tự động phân cấp nhóm câu hỏi dựa trên question_id
  if (question_id) {
    const mainNum = parseFloat(question_id);
    if (mainNum >= 1 && mainNum < 8) {
      session.current_group = Math.floor(mainNum);
    }
  }

  await saveSession(session);

  res.json({
    status: "success",
    session
  });
});

// 5b. Hoàn thành khảo sát và tính điểm TOPSIS chung cuộc
app.post("/api/session/:id/complete", async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) {
    return res.status(400).json({ error: "Mã phiên khảo sát không đúng định dạng UUID." });
  }

  try {
    const session = await getSession(id);
    if (!session) {
      return res.status(404).json({ error: "Không tìm thấy phiên khảo sát tương thích." });
    }

    // Ghi đè toàn bộ câu trả lời cuối cùng từ client lên session trước khi lưu
    // Khắc phục race condition khi user điền khảo sát nhanh, DB chưa kịp lưu multi-select
    const { answers } = req.body || {};
    if (answers && typeof answers === "object") {
      session.answers = { ...session.answers, ...answers };
    }

    // Đánh dấu hoàn thành
    session.status = "completed";
    await saveSession(session);

    // Lấy TẤT CẢ doanh nghiệp đã hoàn thành (đã bao gồm cả doanh nghiệp này)
    const allEnterprises = await getAllCompletedSurveyScores();

    if (allEnterprises.length === 0) {
      return res.status(400).json({ error: "Không có dữ liệu doanh nghiệp nào để tính toán TOPSIS." });
    }

    // Chạy TOPSIS cho TẤT CẢ doanh nghiệp (vì điểm tương đối)
    const allResults = evaluateAllEnterprises(allEnterprises);

    // Chỉ lấy và lưu điểm của doanh nghiệp HIỆN TẠI (không thay đổi điểm các doanh nghiệp đã tham gia khảo sát trước đó)
    const currentResult = allResults.get(session.id);
    if (currentResult) {
      // Map rank_name -> dx_level number
      const dxLevelMap: Record<string, number> = {
        "Khởi động": 1, "Xuất phát": 2, "Tăng tốc": 3, "Tối ưu": 4, "Tinh anh": 5
      };
      const dxLevelNum = dxLevelMap[currentResult.rank_name] || 1;
      await saveTopsisScore(
        session.id,
        currentResult.closeness_score, // raw_score (từ 0 đến 1)
        currentResult.final_score_100, // topsis_score (thang điểm 100)
        dxLevelNum
      );
    }

    // Tìm thông tin điểm gốc g2, g3, g7 của doanh nghiệp hiện tại để trả về vẽ Radar Chart
    const currentEnterprise = allEnterprises.find(e => e.survey_id === session.id);
    let g2_score = 0;
    let g3_score = 0;
    let g7_score = 0;

    if (currentEnterprise) {
      // 1. Tính G3 (Chiến lược): Tỷ lệ phần trăm (thang 0-1.0)
      const q3Keys = ["3.1", "3.2", "3.3", "3.4"];
      let sumG3 = 0;
      for (const k of q3Keys) {
        sumG3 += currentEnterprise.scores[k] || 0;
      }
      g3_score = Math.min(1.0, sumG3 / 14.0); // 14.0 là tổng điểm tối đa G3

      // 2. Tính G2 (Thâm nhập): Tỷ lệ phần trăm (thang 0-1.0)
      const q2Keys = ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"];
      let sumG2 = 0;
      for (const k of q2Keys) {
        sumG2 += currentEnterprise.scores[k] || 0;
      }
      g2_score = Math.min(1.0, sumG2 / 43.0); // 43.0 là tổng điểm tối đa G2

      // G7 đã tính sẵn trong object
      g7_score = currentEnterprise.g7 || 0;
    }

    // Fire-and-forget: sinh báo cáo phân tích chuyên sâu ngầm (không block response)
    if (currentResult) {
      generateAdvisorReport(session, currentResult).catch(err => {
        console.error("[ADVISOR REPORT] Lỗi sinh báo cáo ngầm:", err);
      });
    }

    res.json({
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
});

// 6. Điểm cuối AI Agentic phỏng vấn, slot-filling và kiểm tra chéo (Semantic Chat Endpoint)
app.post("/api/session/:id/chat", async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) {
    return res.status(400).json({ error: "Mã phiên khảo sát không đúng định dạng UUID." });
  }

  try {
    const session = await getSession(id);
    if (!session) {
      return res.status(404).json({ error: "Không tìm thấy phiên khảo sát tương thích." });
    }

    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Tin nhắn gửi đi không được rỗng." });
    }

    // 1. Lưu tin nhắn của user vào hội thoại tạm thời
    session.chatHistory.push({ role: "user", content: message });

    // 2. Kiểm tra xem Gemini API có cấu hình không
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
        // Lấy báo cáo phân tích từ DB (bộ nhớ lõi)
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

        res.json({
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
        // 3. Khởi dựng trạng thái đầu vào cho LangGraph
        const initialState: any = {
          session: session,
          message: message,
          reply: "",
          extracted_slots: [],
          detected_industry_id: null,
          solutions_detected: [],
          cross_validation_question: null
        };

        // 4. Kích hoạt đồ thị điều phối LangGraph
        const finalState: any = await agentGraph.invoke(initialState);

        // 5. Đồng bộ các slots đã được trích xuất vào câu trả lời của Session
        if (finalState.extracted_slots && Array.isArray(finalState.extracted_slots)) {
          for (const slot of finalState.extracted_slots) {
            try {
              // ----- slot‑value handling (array‑based merge) -----
              if (slot.question_id && slot.value) {
                const existing = session.answers[slot.question_id];

                // Normalize any existing value to an array
                const existingVals: string[] = Array.isArray(existing)
                  ? existing
                  : typeof existing === "string"
                    ? existing.split(/\s*,\s*/).map(v => v.trim())
                    : [];

                // New values come as a comma‑separated string
                const newVals = slot.value.split(/\s*,\s*/).map((v: string) => v.trim());

                // Merge, deduplicate, keep as an array
                const merged = Array.from(new Set([...existingVals, ...newVals]));
                session.answers[slot.question_id] = merged.length === 1 ? merged[0] : merged;
              }

              // ----- other updates from the LLM -----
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

        // ----- final reply handling -----
        const reply = finalState.reply || "Tôi đã nhận được thông tin, hãy tiếp tục trao đổi nhé.";

        // 6. Save agent reply to chat history
        session.chatHistory.push({ role: "assistant", content: reply });

        // 7. Persist session to Supabase
        await saveSession(session);

        // Respond back to the frontend
        res.json({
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
});

// 6b. Lấy báo cáo phân tích chuyên sâu Advisor (nếu đã sinh)
app.get("/api/session/:id/report", async (req, res) => {
  const { id } = req.params;
  if (!isUuid(id)) {
    return res.status(400).json({ error: "Mã phiên khảo sát không đúng định dạng UUID." });
  }

  try {
    const report = await getAdvisorReport(id);
    if (!report) {
      return res.json({ status: "generating", report: null });
    }
    return res.json({ status: "ready", report });
  } catch (error: any) {
    console.error("[REPORT ENDPOINT ERROR]", error);
    return res.status(500).json({ error: error.message });
  }
});


// ==========================================
// VITE MIDDLEWARE CONFIGURATION & DEV ENGINE
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[READY] SME-DX System Server is running on http://localhost:${PORT}`);
  });
}

startServer();
