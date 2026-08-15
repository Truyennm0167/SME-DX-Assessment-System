import { ai, ENV, generateContentWithFallback } from "../config/index.js";
import { SurveySession, TopsisResult } from "../types/index.js";
import { getSolutionsForIndustry } from "../constants/index.js";
import { saveAdvisorReport } from "../repositories/advisor.repo.js";

// ============================================================================
// REPORT GENERATOR (Background Task — Chạy 1 lần khi hoàn thành khảo sát)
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

Viết bằng Tiếng Việt, chuyên nghiệp, rõ ràng. Dùng Markdown formatting. Không dùng các ký tự markdown quá đà. Hãy cá nhân hóa nội dung dựa trên dữ liệu thực tế của doanh nghiệp, KHÔNG viết chung chung.
[YÊU CẦU ĐỊNH DẠNG - BẮT BUỘC]
1. KHÔNG sử dụng Markdown Tables (bảng markdown |---|). Thay thế bảng bằng danh sách phân cấp (bullet points dạng thẻ thông tin).
2. KHÔNG sử dụng Code Block/Fenced Code Block để chứa văn bản hay mô tả sơ đồ.
3. KHÔNG sử dụng ký tự vẽ khung ASCII / Box - drawing(như ┌, ─, ┐, │, └, ┘, +--- +).`;

  try {
    console.log(`[REPORT GENERATOR] Bắt đầu sinh báo cáo cho doanh nghiệp ${session.enterprise_name}...`);
    const response = await generateContentWithFallback({
      model: ENV.REPORT_GENERATOR_LLM || "gemini-3.1-flash-lite",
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
