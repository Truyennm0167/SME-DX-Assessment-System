# TÀI LIỆU THIẾT KẾ HỆ THỐNG CHI TIẾT (DETAILED SYSTEM DESIGN DOCUMENT)

**DỰ ÁN:** HỆ THỐNG KHẢO SÁT & TRỢ LÝ CHUYÊN GIA PHÂN TÍCH CHUYỂN ĐỔI SỐ DOANH NGHIỆP NHỎ VÀ VỪA (SME-DX ASSESSMENT & ADVISORY SYSTEM)  
**CĂN CỨ PHÁP LÝ:** QUYẾT ĐỊNH SỐ 1567/QĐ-BKHCN CỦA BỘ KHOA HỌC VÀ CÔNG NGHỆ  
**PHIÊN BẢN TÀI LIỆU:** 1.0.0  
**NGÀY PHÁT HÀNH:** 15/08/2026  
**TRẠNG THÁI:** OFFICIAL DESIGN SPECIFICATION  

---

## MỤC LỤC

1. [TỔNG QUAN HỆ THỐNG (SYSTEM OVERVIEW)](#1-tổng-quan-hệ-thống-system-overview)
   - 1.1. Bối cảnh & Mục tiêu dự án
   - 1.2. Phạm vi hệ thống (Scope)
   - 1.3. Các đối tượng thụ hưởng & Tác nhân (Actors)
   - 1.4. Thuật ngữ & Từ viết tắt (Glossary)
2. [YÊU CẦU HỆ THỐNG (SYSTEM REQUIREMENTS)](#2-yêu-cầu-hệ-thống-system-requirements)
   - 2.1. Yêu cầu chức năng (Functional Requirements - FR)
   - 2.2. Yêu cầu phi chức năng (Non-Functional Requirements - NFR)
3. [KIẾN TRÚC TỔNG THỂ HỆ THỐNG (SYSTEM ARCHITECTURE)](#3-kiến-trúc-tổng-thể-hệ-thống-system-architecture)
   - 3.1. Mô hình Kiến trúc Phân tầng (3-Tier Layered Architecture)
   - 3.2. Sơ đồ Kiến trúc Tổng thể (High-Level Architecture Diagram)
   - 3.3. Luồng tương tác đầu cuối (End-to-End System Flow)
4. [THIẾT KẾ CHI TIẾT CÁC PHÂN HỆ & AGENTIC WORKFLOW](#4-thiết-kế-chi-tiết-các-phân-hệ--agentic-workflow)
   - 4.1. Phân hệ Quản lý Phiên khảo sát & Doanh nghiệp (Session Management)
   - 4.2. Phân hệ Trợ lý Khảo sát Đa tác nhân (Survey Agentic Workflow với LangGraph)
   - 4.3. Phân hệ Động cơ Phát hiện & Giải quyết Mâu thuẫn Dữ liệu (Conflict Detection Engine)
   - 4.4. Phân hệ Đánh giá & Xếp hạng TOPSIS Đa Tiêu Chí (Scoring & Ranking Engine)
   - 4.5. Phân hệ Trợ lý Chuyên gia Tư vấn CĐS & Sinh Báo cáo Tự động (Advisor Agent & Reporting)
   - 4.6. Phân hệ RAG & Vector Knowledge Base (pgvector & Google Embedding)
5. [THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE SCHEMA & DATA MODELS)](#5-thiết-kế-cơ-sở-dữ-liệu-database-schema--data-models)
   - 5.1. Sơ đồ Thực thể Quan hệ (Entity Relationship Diagram - ERD)
   - 5.2. Đặc tả chi tiết các Bảng Dữ liệu (Tables Specification)
   - 5.3. Triggers, Stored Procedures & Vector Search RPC
   - 5.4. Chiến lược Bảo mật Dữ liệu & Phân quyền
6. [THIẾT KẾ GIAO DIỆN & TRẢI NGHIỆM NGƯỜI DÙNG (FRONTEND & UI/UX DESIGN)](#6-thiết-kế-giao-diện--trải-nghiệm-người-dùng-frontend--uiux-design)
   - 6.1. Kiến trúc Giao diện Dual-Pane / Split-View
   - 6.2. Chuyển đổi Trạng thái Giao diện (Survey View vs Result & Advisor View)
   - 6.3. Biểu đồ Radar Chart & Trực quan hóa Chỉ số
   - 6.4. Design System, Chủ đề Sáng/Tối & Micro-interactions
7. [THIẾT KẾ GIAO DIỆN LẬP TRÌNH ỨNG DỤNG (API SPECIFICATIONS)](#7-thiết-kế-giao-diện-lập-trình-ứng-dụng-api-specifications)
   - 7.1. Chuẩn giao tiếp & Mã phản hồi
   - 7.2. Đặc tả chi tiết các RESTful Endpoints
8. [CƠ CHẾ AN TOÀN, TIN CẬY & PHỤC HỒI SỰ CỐ (SECURITY & RESILIENCE)](#8-cơ-chế-an-toàn-tin-cậy--phục-hồi-sự-cố-security--resilience)
   - 8.1. Cơ chế Cascade Multi-Model LLM Fallback
   - 8.2. Cơ chế Lưu trữ Hybrid (Supabase + In-Memory Fallback)
   - 8.3. Kiểm soát Tính hợp lệ Dữ liệu & Xử lý Ngoại lệ Toàn cục
9. [HƯỚNG DẪN TRIỂN KHAI, VẬN HÀNH & ĐỊNH HƯỚNG MỞ RỘNG](#9-hướng-dẫn-triển-khai-vận-hành--định-hướng-mở-rộng)
   - 9.1. Môi trường Thực thi & Biến môi trường
   - 9.2. Quy trình Đóng gói & Khởi chạy (Build & Deployment)
   - 9.3. Lộ trình Nâng cấp & Mở rộng Tương lai (Future Roadmap)

---

## 1. TỔNG QUAN HỆ THỐNG (SYSTEM OVERVIEW)

### 1.1. Bối cảnh & Mục tiêu dự án
Trong bối cảnh cuộc Cách mạng Công nghiệp 4.0, các doanh nghiệp nhỏ và vừa (SME) tại Việt Nam đóng vai trò là xương sống của nền kinh tế nhưng thường gặp nhiều thách thức trong việc xác định hiện trạng, lộ trình và giải pháp chuyển đổi số (CĐS) phù hợp.

Bộ Khoa học và Công nghệ đã ban hành **Quyết định số 1567/QĐ-BKHCN** phê duyệt Bộ chỉ số đánh giá mức độ chuyển đổi số của doanh nghiệp và khung hướng dẫn áp dụng. Hệ thống **SME-DX Assessment & Advisory System** được phát triển nhằm mục đích:
1. **Số hóa quy trình đánh giá:** Cung cấp nền tảng tự đánh giá trực tuyến theo chuẩn khung 7 nhóm tiêu chí (Phụ lục I) và giải pháp đặc thù cho 25 ngành nghề kinh doanh (Phụ lục III).
2. **Trợ lý AI Đa tác nhân (Multi-Agent System):** Ứng dụng mô hình ngôn ngữ lớn (LLM) và LangGraph để hướng dẫn doanh nghiệp hoàn thành khảo sát tự nhiên qua hội thoại (Slot-filling hai chiều), giải đáp căn cứ pháp lý (RAG) và cập nhật thông tin thực tế từ Internet (Google Search Grounding).
3. **Đảm bảo tính trung thực và nhất quán:** Ứng dụng động cơ phát hiện mâu thuẫn lai (Hybrid Rule-based & LLM-based Conflict Detection) nhằm ngăn ngừa tình trạng khai báo thiếu thực tế hoặc xung đột logic giữa các câu trả lời.
4. **Xếp hạng khoa học bằng thuật toán TOPSIS:** Áp dụng phương pháp phân tích quyết định đa tiêu chí (MCDA) TOPSIS 3 tầng để tính toán chỉ số tương đồng với phương án lý tưởng, phân cấp chính xác 5 mức độ chuyển đổi số.
5. **Cá nhân hóa báo cáo và lộ trình:** Tự động sinh báo cáo chuyên sâu và cung cấp Trợ lý Cố vấn CĐS (Advisor Agent) giải đáp chi tiết các bước đi ngắn hạn, trung hạn, dài hạn dựa trên hiện trạng cụ thể của doanh nghiệp.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        QUYẾT ĐỊNH 1567/QĐ-BKHCN                         │
├────────────────────────────────────┬────────────────────────────────────┤
│ PHỤ LỤC I: 7 Nhóm Tiêu chí Chung   │ PHỤ LỤC III: 25 Ngành nghề Hẹp     │
│ 1. Thông tin quy mô & doanh thu    │ - Danh mục giải pháp công nghệ     │
│ 2. Mức độ thâm nhập công nghệ số   │ - Mối quan hệ phụ thuộc công nghệ  │
│ 3. Nhận thức & Chiến lược CĐS      │ - Trọng số nhóm G7                 │
│ 4. Rào cản & Nhu cầu hỗ trợ        │                                    │
│ 5. Kết quả & Năng lực sẵn sàng     │                                    │
└────────────────────────────────────┴────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              SME-DX ASSESSMENT & ADVISORY SYSTEM                        │
│ ┌──────────────────────┐ ┌────────────────────┐ ┌─────────────────────┐ │
│ │ Interactive Survey   │ │ Hybrid Conflict    │ │ TOPSIS Multi-tier   │ │
│ │ & Multi-Agent Chat   │ │ Detection Engine   │ │ Ranking & Scoring   │ │
│ └──────────────────────┘ └────────────────────┘ └─────────────────────┘ │
│ ┌──────────────────────┐ ┌────────────────────┐ ┌─────────────────────┐ │
│ │ Automated Deep       │ │ Advisor Agent with │ │ E-Certificate &     │ │
│ │ Report Generation    │ │ Core Memory + RAG  │ │ OTP Verification    │ │
│ └──────────────────────┘ └────────────────────┘ └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.2. Phạm vi hệ thống (Scope)
- **Đối tượng áp dụng:** Doanh nghiệp nhỏ và vừa (SME), hợp tác xã, hộ kinh doanh trên lãnh thổ Việt Nam thuộc 25 nhóm ngành chuẩn hóa (Bán lẻ, Sắt thép, Du lịch, Ô tô, FnB, Logistics, Nông nghiệp, Xây dựng, Y tế...).
- **Chức năng chính:**
  - Khảo sát trực tiếp qua Dynamic Live Form song hành với Chatbot AI thông minh.
  - Tự động điền thông tin doanh nghiệp qua API tra cứu Mã số thuế (MST).
  - Tự động phát hiện mâu thuẫn logic và hỗ trợ doanh nghiệp đính chính dữ liệu.
  - Tính điểm TOPSIS đa tầng, phân hạng 5 cấp độ CĐS (Khởi động, Xuất phát, Tăng tốc, Tối ưu, Tinh anh).
  - Trực quan hóa điểm số trên biểu đồ Radar Chart và ma trận so sánh.
  - Tự động sinh báo cáo phân tích toàn diện và cung cấp kênh tư vấn 1-1 với Advisor Agent.
  - Cấp Giấy chứng nhận CĐS điện tử kèm mã QR và cơ chế xác thực OTP.

### 1.3. Các đối tượng thụ hưởng & Tác nhân (Actors)
1. **Đại diện Doanh nghiệp SME (SME Representative):** Người dùng trực tiếp tham gia đánh giá, trò chuyện với AI, xem báo cáo phân tích, nhận khuyến nghị lộ trình và đăng ký cấp chứng nhận.
2. **Chuyên gia / Cán bộ CĐS (Officer / Consultant):** Tra cứu kết quả đánh giá, sử dụng báo cáo chuẩn hóa để hỗ trợ tư vấn chuyên sâu cho doanh nghiệp.
3. **Quản trị viên Hệ thống (System Admin):** Quản lý cơ sở dữ liệu, giám sát phiên khảo sát hoàn thành, cập nhật trọng số tiêu chí và danh mục tài liệu pháp quy RAG.

### 1.4. Thuật ngữ & Từ viết tắt (Glossary)
| Thuật ngữ | Tên tiếng Anh / Giải thích | Ý nghĩa trong hệ thống |
| :--- | :--- | :--- |
| **SME** | Small and Medium Enterprises | Doanh nghiệp nhỏ và vừa |
| **DX** | Digital Transformation | Chuyển đổi số |
| **TOPSIS** | Technique for Order Preference by Similarity to Ideal Solution | Phương pháp phân tích quyết định đa tiêu chí so sánh với phương án lý tưởng |
| **PIS / NIS** | Positive Ideal Solution / Negative Ideal Solution | Phương án lý tưởng tốt nhất / tệ nhất trong không gian vector đa chiều |
| **RAG** | Retrieval-Augmented Generation | Kỹ thuật tăng cường tạo sinh câu trả lời bằng cách truy xuất tài liệu tri thức |
| **LLM** | Large Language Model | Mô hình ngôn ngữ lớn (Google Gemini) |
| **LangGraph** | Multi-Agent Orchestration Framework | Khung điều phối quy trình tác tử đa bước có trạng thái |
| **pgvector** | PostgreSQL Vector Extension | Tiện ích mở rộng hỗ trợ lưu trữ và tìm kiếm vector tương đồng trong PostgreSQL |
| **HNSW** | Hierarchical Navigable Small World | Thuật toán lập chỉ mục tìm kiếm vector gần đúng tốc độ cao |
| **Slot Filling** | Information Extraction Technique | Trích xuất thông tin có cấu trúc từ văn bản hội thoại tự nhiên vào các trường khảo sát |
| **RLS** | Row Level Security | Tính năng bảo mật phân quyền ở cấp độ hàng trong PostgreSQL / Supabase |

---

## 2. YÊU CẦU HỆ THỐNG (SYSTEM REQUIREMENTS)

### 2.1. Yêu cầu chức năng (Functional Requirements - FR)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         DANH MỤC YÊU CẦU CHỨC NĂNG (FR)                         │
├───────┬───────────────────────────────┬─────────────────────────────────────────┤
│ Mã FR │ Tên Chức năng                 │ Mô tả Tóm tắt                           │
├───────┼───────────────────────────────┼─────────────────────────────────────────┤
│ FR-01 │ Khởi tạo & Tra cứu MST        │ Tạo phiên khảo sát, tự động điền tên,   │
│       │                               │ địa chỉ theo Mã số thuế                 │
│ FR-02 │ Dynamic Live Form 7 Nhóm      │ Hiển thị bảng hỏi tương tác động, hỗ    │
│       │                               │ trợ chọn đơn/nhiều/độc quyền            │
│ FR-03 │ Trợ lý AI Khảo sát Đa tác nhân│ Chatbot thông minh, Slot-filling 2 chiều│
│       │ (Survey Multi-Agent)          │ routing RAG pháp lý & Search Grounding  │
│ FR-04 │ Động cơ Kiểm tra Mâu thuẫn    │ Phát hiện mâu thuẫn 2 tầng: Rule-based  │
│       │ (Conflict Detection Engine)   │ tĩnh và LLM contextual theo lịch sử chat│
│ FR-05 │ Động cơ Tính điểm TOPSIS      │ Chuẩn hóa vector, tính khoảng cách PIS/ │
│       │                               │ NIS, xếp hạng 5 cấp độ DX               │
│ FR-06 │ Tự động Sinh Báo cáo Chuyên sâu│ Background Task sinh báo cáo phân tích │
│       │ (Report Generator)            │ 6 phần toàn diện khi hoàn thành khảo sát│
│ FR-07 │ Trợ lý Tư vấn CĐS (Advisor)   │ Kênh tư vấn chuyên sâu sử dụng "bộ nhớ │
│       │                               │ lõi" báo cáo và Google Search           │
│ FR-08 │ Cấp Giấy chứng nhận & OTP     │ Điền thông tin, xác thực OTP, cấp chứng │
│       │                               │ nhận CĐS điện tử có mã định danh        │
│ FR-09 │ Giám sát & Quản lý Phiên      │ Xem danh sách các phiên khảo sát đã     │
│       │                               │ hoàn thành, điểm số và thông tin DN     │
└───────┴───────────────────────────────┴─────────────────────────────────────────┘
```

#### Chi tiết các yêu cầu chức năng cốt lõi:
- **FR-01: Khởi tạo phiên & Tra cứu MST:**
  - Tiếp nhận `tax_code`, `company_name`, `address`, `industry_id`.
  - Tự động sinh `survey_id` chuẩn UUIDv4.
  - Tích hợp endpoint `/api/tax-lookup/:taxCode` để điền trước thông tin doanh nghiệp.
- **FR-02: Bảng hỏi động 7 nhóm tiêu chí:**
  - Nhóm 1: Thông tin quy mô & doanh thu (Câu 1.1 - 1.2).
  - Nhóm 2: Mức độ thâm nhập công nghệ số (Câu 2.1 - 2.6).
  - Nhóm 3: Nhận thức & Chiến lược CĐS (Câu 3.1 - 3.4).
  - Nhóm 4: Khó khăn & Nhu cầu hỗ trợ (Câu 4.1 - 4.4).
  - Nhóm 5: Kết quả & Năng lực sẵn sàng (Câu 5.1 - 5.3).
  - Nhóm 7: Danh mục giải pháp chuyên sâu theo 25 ngành nghề kinh doanh (Câu 7.1).
  - Cơ chế *Exclusive None Option*: Khi chọn các đáp án phủ định như "Không sử dụng cloud" (2.1), "Không có" (2.4), "Không sử dụng" (2.5), hệ thống tự động hủy chọn các đáp án khác và ngược lại.
- **FR-03: Khảo sát tương tác với Survey Agent Graph:**
  - Bóc tách thực thể theo cấu trúc JSON Schema (`survey_responses_delta`, `solutions_detected`, `next_question_id`, `suggested_options`, `explanation_or_query`).
  - Cho phép người dùng chỉnh sửa, đính chính câu trả lời bằng giọng văn tự nhiên.
  - Đồng bộ thời gian thực hai chiều giữa ô Chat và bảng Dynamic Form bên phải.
- **FR-04: Động cơ phát hiện mâu thuẫn 2 tầng:**
  - Kiểm tra trước khi nộp bài khảo sát.
  - Phát hiện mâu thuẫn hạ tầng Cloud, Phân tích dữ liệu, An toàn thông tin, Kênh giao tiếp, Chiến lược rỗng, Sẵn sàng ảo, Đầu tư mâu thuẫn, và Vi phạm phụ thuộc công nghệ.
  - Hiển thị Modal Cảnh báo phân loại rõ `hard` (mâu thuẫn nghiêm trọng) và `soft` (gợi ý/khuyến nghị).
- **FR-05: Động cơ TOPSIS 3 tầng:**
  - Tầng 1: TOPSIS nhóm G2 (6 tiêu chí, trọng số `[0.15, 0.15, 0.25, 0.25, 0.10, 0.10]`).
  - Tầng 2: TOPSIS nhóm G3 (4 tiêu chí chuẩn hóa theo điểm tối đa).
  - Tầng 3: Điểm G7 (Giải pháp ngành Phụ lục III, xét trọng số độc lập 1.0 và phụ thuộc 0.5).
  - Tầng 4: TOPSIS chung cuộc kết hợp `[G2, G3, G7]` với trọng số `[1/3, 1/3, 1/3]`.
  - Phân cấp thành 5 mức độ: Cấp 1 (Khởi động), Cấp 2 (Xuất phát), Cấp 3 (Tăng tốc), Cấp 4 (Tối ưu), Cấp 5 (Tinh anh).
- **FR-06: Sinh báo cáo phân tích chuyên sâu:**
  - Kích hoạt ngầm không chặn luồng trả lời của người dùng.
  - Báo cáo gồm 6 phần: Tổng quan, Điểm mạnh, Điểm yếu, Định vị cấp độ & khoảng cách, Lộ trình cá nhân hóa (Ngắn hạn 0-6 tháng, Trung hạn 6-18 tháng, Dài hạn 18-36 tháng), Đề xuất giải pháp cụ thể.
- **FR-07: Advisor Agent:**
  - Sử dụng Báo cáo phân tích chuyên sâu làm "Bộ nhớ lõi" (Core Memory).
  - Định tuyến tự động: Tra cứu pháp quy (RAG) hoặc Tư vấn giải pháp/lộ trình (Advisor Chat + Google Search).
- **FR-08: Giấy chứng nhận CĐS & Xác thực OTP:**
  - Form thu thập họ tên, email, số điện thoại người yêu cầu.
  - Gửi mã OTP xác thực (hỗ trợ hash và kiểm tra thời gian hết hạn).
  - Cấp mã chứng nhận định danh duy nhất kèm thời gian cấp.

### 2.2. Yêu cầu phi chức năng (Non-Functional Requirements - NFR)
- **NFR-01: Hiệu năng & Tốc độ phản hồi (Performance):**
  - Thời gian phản hồi API tra cứu trạng thái phiên < 150ms.
  - Thời gian phản hồi phân tích mâu thuẫn (Rule-based) < 50ms; kết hợp LLM < 2.5s.
  - Thời gian tính toán TOPSIS toàn bộ tập dữ liệu doanh nghiệp < 100ms.
  - Truy vấn vector tương đồng pgvector HNSW < 80ms cho top 8 tài liệu.
- **NFR-02: Tính sẵn sàng & Chống chịu lỗi (High Availability & Resilience):**
  - Cơ chế **Cascade Multi-Model Fallback**: Tự động chuyển đổi mượt qua 5 mô hình LLM (`gemini-3.1-flash-lite` -> `gemini-3-flash` -> `gemini-2.5-flash` -> `gemini-2.5-flash-lite` -> `gemma-4-31b-it`) khi gặp lỗi 429 Quota Exceeded hoặc 503 Service Unavailable.
  - Cơ chế **Dual Storage Mode**: Tự động duy trì lưu trữ In-Memory khi chưa cấu hình Supabase credentials hoặc khi mất kết nối mạng.
- **NFR-03: Tính bảo mật & Toàn vẹn (Security & Data Integrity):**
  - Kiểm tra tính hợp lệ của tham số UUID (Middleware `validateUuidParam`).
  - Phân tách cấu trúc dữ liệu theo nguyên tắc chuẩn hóa 3NF trong PostgreSQL.
  - Không để lộ API Key trên giao diện Client-side.
- **NFR-04: Tính trải nghiệm & Tương thích (Usability & Responsiveness):**
  - Giao diện Single Page Application (SPA) thích ứng hoàn hảo trên Desktop (Split View), Tablet và Mobile (Collapsible Drawer).
  - Hỗ trợ giao diện Sáng / Tối (Light/Dark Mode) với độ tương phản đạt chuẩn WCAG AA.

---

## 3. KIẾN TRÚC TỔNG THỂ HỆ THỐNG (SYSTEM ARCHITECTURE)

### 3.1. Mô hình Kiến trúc Phân tầng (3-Tier Layered Architecture)

Hệ thống được thiết kế theo mô hình 3 tầng hiện đại, phân tách rõ ràng giữa giao diện người dùng, logic điều phối tác tử thông minh và tầng lưu trữ tri thức:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       1. PRESENTATION TIER (CLIENT)                         │
│  React 19 | Vite | TypeScript | Tailwind CSS v4 | Motion | Lucide Icons    │
│  ┌───────────────────────────────┐ ┌──────────────────────────────────────┐ │
│  │ Interactive Survey Dynamic Form│ │ Intelligent Chat Interface (AI Bot) │ │
│  └───────────────────────────────┘ └──────────────────────────────────────┘ │
│  ┌───────────────────────────────┐ ┌──────────────────────────────────────┐ │
│  │ Multi-axis Dynamic Radar Chart│ │ E-Certificate & Verification Modal  │ │
│  └───────────────────────────────┘ └──────────────────────────────────────┘ │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ HTTP / REST APIs (JSON)
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                  2. APPLICATION & AGENTIC ORCHESTRATION TIER                │
│  Express.js | TypeScript Node.js | LangGraph StateGraph | Google GenAI SDK │
│                                                                             │
│  ┌────────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐ │
│  │ REST API Controllers   │ │ Survey Agent Graph  │ │ Advisor Agent Graph │ │
│  │ - Session, Tax, Ind... │ │ - Supervisor, Grader│ │ - Supervisor Node   │ │
│  │ - Chat, Report, TOPSIS │ │ - RAG, Search, Survey│ │ - Core Memory, RAG  │ │
│  └────────────────────────┘ └─────────────────────┘ └─────────────────────┘ │
│  ┌────────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐ │
│  │ Conflict Engine        │ │ TOPSIS Scoring      │ │ Background Report   │ │
│  │ - Rule-based Detector  │ │ - G2, G3, G7 Matrix │ │ Generator Service   │ │
│  │ - Contextual LLM Check │ │ - Distance & Ranking│ │ (Gemini LLM)        │ │
│  └────────────────────────┘ └─────────────────────┘ └─────────────────────┘ │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Supabase Client / RPC / SQL
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                    3. DATA & VECTOR KNOWLEDGE BASE TIER                     │
│  Supabase Cloud (PostgreSQL) | pgvector Extension | In-Memory Local Cache   │
│                                                                             │
│  ┌────────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐ │
│  │ Relational Tables      │ │ Vector Store        │ │ Memory Store        │ │
│  │ - users, enterprises   │ │ - documents (3072d) │ │ - SESSIONS cache    │ │
│  │ - surveys, answers     │ │ - HNSW Cosine Index │ │ - Fallback Session  │ │
│  │ - chat_messages, certs │ │ - match_documents() │ │   State             │ │
│  └────────────────────────┘ └─────────────────────┘ └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2. Sơ đồ Kiến trúc Tổng thể (High-Level Architecture Diagram)

```mermaid
graph TB
    subgraph Client["Client Tier (Frontend SPA)"]
        UI["React 19 SPA (Vite + TailwindCSS)"]
        Form["Dynamic Live Form\n(7 Criteria Groups)"]
        ChatUI["Realtime Chat Assistant\n(Chips, Markdown, Sync)"]
        Radar["Dynamic SVG Radar Chart"]
        ConflictModal["Conflict Resolution Modal"]
    end

    subgraph API_Gateway["Application Layer (Express.js API)"]
        Router["Express API Router\n(/api)"]
        AuthMiddleware["UUID Validator\n& Error Handlers"]
        SessionCtrl["Session Controller"]
        ChatCtrl["Chat Controller"]
        IndustryCtrl["Industry Controller"]
        AdvisorCtrl["Advisor Controller"]
    end

    subgraph Agentic_Layer["Agentic Orchestration Layer (LangGraph)"]
        SurveyGraph["Survey Agent Graph\n(Supervisor -> Grader -> RAG / Search / Survey)"]
        AdvisorGraph["Advisor Agent Graph\n(Supervisor -> Advisor Chat / RAG)"]
        ConflictEngine["Hybrid Conflict Engine\n(Rule-based + Contextual LLM)"]
        TOPSISEngine["TOPSIS Engine\n(G2 + G3 + G7 Multi-tier Vector Math)"]
        ReportWorker["Background Report Generator\n(Automated Synthesis)"]
    end

    subgraph External_AI["Google Gemini AI Platform"]
        GeminiAPI["@google/genai SDK"]
        LLM_Cascade["Multi-Model Fallback Queue\n(3.1-flash-lite > 3-flash > 2.5-flash > gemma)"]
        EmbeddingAPI["Gemini Embedding Model\n(gemini-embedding-001 - 3072d)"]
        GoogleSearch["Google Search Grounding Tool"]
    end

    subgraph Database_Layer["Data & Knowledge Storage (Supabase PostgreSQL)"]
        RelationalDB[("Relational DB Tables\n(enterprises, surveys, answers,\nchat_messages, certificates)")]
        VectorDB[("Vector Store (pgvector)\n(documents table + HNSW Index)")]
        LocalCache[("In-Memory State Cache\n(SESSIONS Object)")]
    end

    %% Client to API
    UI --> Router
    Form -.-> Router
    ChatUI -.-> Router

    %% Router to Controllers
    Router --> AuthMiddleware
    AuthMiddleware --> SessionCtrl
    AuthMiddleware --> ChatCtrl
    AuthMiddleware --> IndustryCtrl
    AuthMiddleware --> AdvisorCtrl

    %% Controllers to Agentic Layer
    ChatCtrl --> SurveyGraph
    ChatCtrl --> AdvisorGraph
    SessionCtrl --> ConflictEngine
    SessionCtrl --> TOPSISEngine
    SessionCtrl --> ReportWorker

    %% Agents to External AI
    SurveyGraph --> GeminiAPI
    AdvisorGraph --> GeminiAPI
    ConflictEngine --> GeminiAPI
    ReportWorker --> GeminiAPI
    GeminiAPI --> LLM_Cascade
    GeminiAPI --> EmbeddingAPI
    GeminiAPI --> GoogleSearch

    %% Layer to Data
    SurveyGraph --> VectorDB
    AdvisorGraph --> VectorDB
    SessionCtrl --> RelationalDB
    SessionCtrl --> LocalCache
    ChatCtrl --> RelationalDB
    ChatCtrl --> LocalCache
    ReportWorker --> RelationalDB
```

### 3.3. Luồng tương tác đầu cuối (End-to-End System Flow)

Quy trình hoạt động toàn diện từ lúc doanh nghiệp bắt đầu khảo sát đến khi nhận tư vấn lộ trình CĐS:

```mermaid
sequenceDiagram
    autonumber
    actor User as Đại diện Doanh nghiệp (SME)
    participant UI as Giao diện Web (React SPA)
    participant API as Backend Express Server
    participant SurveyAgent as Survey Agent Graph (LangGraph)
    participant Conflict as Conflict Detection Engine
    participant TOPSIS as TOPSIS Scoring Engine
    participant AdvisorWorker as Background Report Worker
    participant AdvisorAgent as Advisor Agent Graph
    participant DB as Supabase PostgreSQL / pgvector

    %% Bước 1: Khởi tạo phiên
    User->>UI: Nhập Mã số thuế & Tên doanh nghiệp
    UI->>API: POST /api/session/start
    API->>DB: Upsert enterprise & survey session
    API-->>UI: Trả về session_id & Câu chào AI khởi tạo
    UI-->>User: Hiển thị giao diện khảo sát Dual-Pane

    %% Bước 2: Khảo sát qua Chat hoặc Form
    loop Quá trình Khảo sát Tương tác
        alt Người dùng nhập tin nhắn chat
            User->>UI: Nhắn tin ("Bên anh có 25 người, doanh thu 8 tỷ...")
            UI->>API: POST /api/session/:id/chat { message }
            API->>SurveyAgent: Invoke graph với GraphState
            SurveyAgent->>SurveyAgent: Slot Filling & Solution Detection
            SurveyAgent-->>API: Trả về extracted_slots & reply & suggested_options
            API->>DB: Lưu chat_messages & Cập nhật answers
            API-->>UI: Cập nhật giao diện Chat & Auto-check Live Form
        else Người dùng tích chọn trên Live Form
            User->>UI: Chọn trực tiếp radio/checkbox trên Form
            UI->>API: POST /api/session/:id/response { question_id, value }
            API->>DB: Upsert survey_answers
            API-->>UI: Đồng bộ trạng thái form
        end
    end

    %% Bước 3: Nộp bài & Kiểm tra mâu thuẫn
    User->>UI: Bấm nút "Hoàn thành khảo sát"
    UI->>API: POST /api/session/:id/check-conflicts
    API->>Conflict: Phân tích Rule-based & LLM Contextual
    Conflict-->>API: Danh sách mâu thuẫn (Hard / Soft)
    
    alt Có mâu thuẫn nghiêm trọng (Hard Conflict)
        API-->>UI: has_conflicts = true, trả về conflicts[]
        UI-->>User: Mở Modal cảnh báo mâu thuẫn (Yêu cầu đính chính)
        User->>UI: Đính chính đáp án hoặc giải thích qua Chat
    else Không có mâu thuẫn hoặc đã giải quyết xong
        API-->>UI: has_conflicts = false
        UI->>API: POST /api/session/:id/complete
        API->>TOPSIS: Tính toán ma trận TOPSIS (G2, G3, G7 -> Final Score)
        TOPSIS-->>API: Điểm số, Cấp độ CĐS (1-5), Xếp hạng
        API->>DB: Lưu topsis_score, dx_level vào bảng surveys
        
        %% Kích hoạt Background Worker
        par Kích hoạt sinh báo cáo ngầm
            API-)AdvisorWorker: generateAdvisorReport(session, topsisResult)
            AdvisorWorker->>DB: Upsert vào advisor_reports
        and Trả kết quả về Frontend
            API-->>UI: Trả về kết quả TOPSIS & Chuyển sang Result View
        end
        UI-->>User: Hiển thị Thẻ Cấp độ, Biểu đồ Radar, Báo cáo & Kênh Chat Advisor
    end

    %% Bước 4: Tư vấn chuyên sâu với Advisor
    loop Tư vấn sau đánh giá
        User->>UI: Hỏi Trợ lý Advisor ("Tư vấn cho tôi lộ trình 6 tháng...")
        UI->>API: POST /api/session/:id/chat { message }
        API->>DB: Lấy báo cáo từ advisor_reports (Bộ nhớ lõi)
        API->>AdvisorAgent: Invoke Advisor Graph (Report + Google Search)
        AdvisorAgent-->>API: Câu trả lời tư vấn cá nhân hóa
        API->>DB: Lưu lịch sử chat
        API-->>UI: Hiển thị phản hồi tư vấn của Chuyên gia AI
    end
```

---

## 4. THIẾT KẾ CHI TIẾT CÁC PHÂN HỆ & AGENTIC WORKFLOW

### 4.1. Phân hệ Quản lý Phiên khảo sát & Doanh nghiệp (Session Management)

Phân hệ chịu trách nhiệm quản trị vòng đời của cuộc khảo sát từ khi khởi tạo đến khi đóng phiên:
- **Cấu trúc Trạng thái Phiên (`SurveySession`):**
  ```typescript
  export interface SurveySession {
    id: string;                    // UUID duy nhất của phiên khảo sát
    enterprise_id: string;         // Khóa ngoại liên kết bảng enterprises
    industry_id: number;           // ID ngành nghề (1-25) theo Phụ lục III
    tax_id: string;                // Mã số thuế doanh nghiệp
    enterprise_name: string;       // Tên chính thức của doanh nghiệp
    address?: string;              // Địa chỉ đăng ký kinh doanh
    main_field?: string;           // Tên lĩnh vực hoạt động chính
    status: "in_progress" | "completed"; // Trạng thái khảo sát
    current_group: number;         // Nhóm câu hỏi hiện tại (1-7)
    answers: Record<string, any>;  // Bản đồ câu trả lời { "1.1": "10–49 người", "2.1": ["FPT", "Viettel"], ... }
    chatHistory: ChatMessage[];    // Toàn bộ lịch sử trao đổi với AI
  }
  ```
- **Xử lý Độc quyền Phủ định (`isExclusiveNoneOption`):**
  Hệ thống duy trì tập luật loại trừ cho các câu hỏi đa lựa chọn:
  - Câu 2.1 (Cloud): `"Không sử dụng cloud"` loại trừ mọi nhà cung cấp (`VNPT`, `Viettel`, `FPT`, `Google`, `Microsoft`, `Amazon`, `Khác`).
  - Câu 2.4 (Bảo mật): `"Không có"` loại trừ các phương án bảo mật khác.
  - Câu 2.5 (Kênh giao tiếp): `"Không sử dụng"` loại trừ các kênh liên lạc khác.

---

### 4.2. Phân hệ Trợ lý Khảo sát Đa tác nhân (Survey Agentic Workflow với LangGraph)

Hệ thống sử dụng `@langchain/langgraph` để xây dựng một đồ thị trạng thái có khả năng tự động rẽ nhánh dựa trên phân loại ý định người dùng.

```mermaid
graph TD
    Start([START]) --> Supervisor[1. Supervisor Node\nPhân loại Intent: RAG_SEARCH vs SURVEY]
    
    Supervisor -->|Intent == RAG_SEARCH| Grader[2a. Grader Node\nTruy xuất pgvector & Chấm điểm độ phù hợp]
    Supervisor -->|Intent == SURVEY| Survey[3. Survey Node\nSlot Filling & Gợi ý câu hỏi kế tiếp]
    
    Grader -->|Grade == YES| RAG[2b. RAG Node\nSinh câu trả lời trích dẫn văn bản pháp luật]
    Grader -->|Grade == NO / ERROR| Search[2c. SearchGrounding Node\nTra cứu thông tin Internet bằng Google Search]
    
    RAG --> End([END])
    Search --> End([END])
    Survey --> End([END])

    classDef startEnd fill:#4f46e5,stroke:#3730a3,stroke-width:2px,color:#fff;
    classDef nodeStyle fill:#f8fafc,stroke:#64748b,stroke-width:1.5px,color:#0f172a;
    classDef highlight fill:#0284c7,stroke:#0369a1,stroke-width:2px,color:#fff;
    
    class Start,End startEnd;
    class Supervisor,Grader nodeStyle;
    class RAG,Search,Survey highlight;
```

#### Đặc tả các Node trong Survey Graph:
1. **`SupervisorNode` (Router Điều hướng):**
   - **Đầu vào:** Câu hỏi của người dùng và 4 lượt chat gần nhất.
   - **Nhiệm vụ:** Phân loại ý định thành một trong hai nhãn:
     - `RAG_SEARCH`: Hỏi đáp kiến thức, quy định pháp luật, tra cứu Điều/Khoản trong Quyết định 1567.
     - `SURVEY`: Cung cấp thông tin khảo sát, trả lời câu hỏi, đính chính đáp án, giải thích mâu thuẫn.
   - **Cấu hình Model:** `gemini-3.1-flash-lite`, `temperature = 0.0`.
2. **`GraderNode` (Đánh giá Tài liệu Tri thức):**
   - **Nhiệm vụ:** Gọi hàm `retrieve(query)` để lấy Top 8 tài liệu tương đồng nhất từ pgvector. Đánh giá xem ngữ cảnh tài liệu có đủ thông tin trả lời chính xác câu hỏi hay không.
   - **Kết quả:** Trả về `YES` (đủ thông tin) hoặc `NO` (thiếu thông tin, cần tìm kiếm ngoài).
3. **`RAGNode` (Sinh phản hồi Pháp lý):**
   - **Nhiệm vụ:** Sinh câu trả lời chuẩn xác dựa trên context tài liệu trích xuất từ Quyết định 1567, bắt buộc ghi rõ nguồn trích dẫn (`doc_title`, `hierarchy_path`).
   - **Quy tắc:** Định dạng tin nhắn thân thiện kiểu trao đổi công việc, không dùng bảng markdown phức tạp.
4. **`SearchGroundingNode` (Tìm kiếm Internet):**
   - **Nhiệm vụ:** Kích hoạt công cụ `googleSearch: {}` của Gemini khi tài liệu nội bộ không chứa câu trả lời.
5. **`SurveyNode` (Trích xuất Thông tin & Điều phối Bảng hỏi):**
   - **Đầu vào:** Câu chat của người dùng, ngành nghề hiện tại, trạng thái khảo sát đã có.
   - **Cấu trúc Output bắt buộc (JSON Schema Enforcement):**
     - `survey_responses_delta`: Mảng các cặp `[{ question_id, value }]` được trích xuất mới.
     - `solutions_detected`: Mảng các mã giải pháp phần mềm chuyên ngành phát hiện trong lời nói.
     - `next_question_id`: ID câu hỏi cần hỏi tiếp theo hoặc `"DONE"`.
     - `suggested_options`: Danh sách 2-3 gợi ý câu trả lời ngắn gọn, gần gũi.
     - `explanation_or_query`: Phản hồi tự nhiên của trợ lý ảo.

---

### 4.3. Phân hệ Động cơ Phát hiện & Giải quyết Mâu thuẫn Dữ liệu (Conflict Detection Engine)

Để đảm bảo kết quả khảo sát phản ánh đúng thực trạng doanh nghiệp, hệ thống áp dụng kiến trúc phát hiện mâu thuẫn 2 tầng (Hybrid 2-Tier Architecture):

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     HYBRID CONFLICT DETECTION ENGINE                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  TẦNG 1: STATIC RULE-BASED DETECTOR (Tập luật tiền kiểm tra)                │
│  ├─ 1. Mâu thuẫn Cloud: Câu 2.1 "Không dùng" vs Giải pháp Cloud (Phụ lục 3) │
│  ├─ 2. Mâu thuẫn AI/Analytics: Câu 2.3 "Không dùng" vs Giải pháp AI/RMS    │
│  ├─ 3. Mâu thuẫn An toàn thông tin: Câu 2.4 "Không có" vs Blockchain       │
│  ├─ 4. Mâu thuẫn Kênh CSKH: Câu 2.5 "Không chatbot" vs Giải pháp Trợ lý ảo │
│  ├─ 5. Chiến lược rỗng: Câu 3.2 "Có chiến lược" vs 3.3 (Không ai) & 3.4 (0)│
│  ├─ 6. Sẵn sàng ảo: Câu 5.2 "Rất cao" vs Câu 3.1 "Không biết gì"           │
│  ├─ 7. Đầu tư mâu thuẫn: Câu 4.3 "Sẵn sàng" vs Câu 4.1 "Không thấy cần"     │
│  └─ 8. Vi phạm phụ thuộc nhân quả: Chọn giải pháp con nhưng thiếu nền tảng  │
├─────────────────────────────────────────────────────────────────────────────┤
│  TẦNG 2: CONTEXTUAL LLM CONFLICT DETECTOR (Đối chiếu Lời khai vs Form)       │
│  ├─ Lấy 10 lượt hội thoại gần nhất trong chatHistory                        │
│  ├─ Đối chiếu trực tiếp lời khai số học (ví dụ: Chat: 4 người vs Form: >200)│
│  ├─ Lọc bỏ các trường hợp hợp lý nghiệp vụ (Kiêm nhiệm IT, mở rộng sau...)  │
│  └─ Chỉ báo cáo mâu thuẫn khi mức độ tin cậy (confidence) đạt mức "HIGH"    │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Phân loại mức độ mâu thuẫn:
- **`hard` (Mâu thuẫn Nghiêm trọng):** Xung đột logic tuyệt đối. Hệ thống **chặn hoàn thành khảo sát** và yêu cầu người dùng đính chính qua Modal cảnh báo hoặc tương tác với Chatbot.
- **`soft` (Cảnh báo / Gợi ý):** Vi phạm phụ thuộc công nghệ không bắt buộc (ví dụ: triển khai CRM trước khi có phần mềm tổng đài). Cho phép người dùng xác nhận và tiếp tục nếu có hạ tầng thay thế.

---

### 4.4. Phân hệ Đánh giá & Xếp hạng TOPSIS Đa Tiêu Chí (Scoring & Ranking Engine)

Thuật toán TOPSIS (Technique for Order Preference by Similarity to Ideal Solution) thực hiện xếp hạng mức độ chuyển đổi số của doanh nghiệp dựa trên khoảng cách hình học tới phương án lý tưởng tốt nhất ($A^+$) và phương án tệ nhất ($A^-$).

```
                      ┌─────────────────────────────────────────┐
                      │  MA TRẬN G2 (Hạ tầng số - 6 tiêu chí)   │
                      │  Chuẩn hóa & TOPSIS riêng biệt          │
                      └────────────────────┬────────────────────┘
                                           │ Điểm G2_Score [0, 1]
                                           ▼
┌──────────────────────────────────────┐ ┌──────────────────────────────────────┐
│ MA TRẬN G3 (Chiến lược - 4 tiêu chí) │ │ ĐIỂM G7 (Giải pháp ngành Phụ lục 3)  │
│ Chuẩn hóa & TOPSIS riêng biệt        │ │ Xét trọng số độc lập (1.0) & phụ thuộc│
└──────────────────┬───────────────────┘ └──────────────────┬───────────────────┘
                   │ Điểm G3_Score [0, 1]                   │ Điểm G7_Score [0, 1]
                   └───────────────────────┬────────────────┘
                                           │
                                           ▼
                      ┌─────────────────────────────────────────┐
                      │  TOPSIS CHUNG CUỘC (Ma trận 3 chiều)    │
                      │  Trọng số: [1/3, 1/3, 1/3]              │
                      │  Khoảng cách Euclidean tới PIS & NIS    │
                      └────────────────────┬────────────────────┘
                                           │ Điểm Closeness Ci [0, 1]
                                           ▼
                      ┌─────────────────────────────────────────┐
                      │  QUY ĐỔI THANG ĐIỂM 100 & PHÂN CẤP DX   │
                      │  Cấp 1 -> Cấp 2 -> Cấp 3 -> Cấp 4 -> 5  │
                      └─────────────────────────────────────────┘
```

#### Các bước toán học chi tiết:
1. **Bước 1: Chuẩn hóa Vector (Vector Normalization):**
   $$r_{ij} = \frac{x_{ij}}{\sqrt{\sum_{k=1}^{m} x_{kj}^2} + \epsilon}$$
   *(với $\epsilon = 10^{-9}$ để triệt tiêu lỗi chia cho 0)*.

2. **Bước 2: Nhân trọng số tiêu chí (Weighted Normalization):**
   $$v_{ij} = r_{ij} \times w_j \quad \text{với} \quad \sum w_j = 1.0$$
   - Đối với nhóm G2: Trọng số các tiêu chí từ 2.1 đến 2.6 lần lượt là $w = [0.15, 0.15, 0.25, 0.25, 0.10, 0.10]$.
   - Đối với TOPSIS Chung cuộc: Trọng số $w = [1/3, 1/3, 1/3]$ cho $G2, G3, G7$.

3. **Bước 3: Xác định Giải pháp Lý tưởng Tốt nhất (PIS - $A^+$) và Tệ nhất (NIS - $A^-$):**
   $$A^+ = \{ \max_i(v_{ij}) \mid j \in J^+ \}, \quad A^- = \{ \min_i(v_{ij}) \mid j \in J^+ \}$$

4. **Bước 4: Tính Khoảng cách Euclidean:**
   $$S_i^+ = \sqrt{\sum_{j=1}^{n} (v_{ij} - v_j^+)^2}, \quad S_i^- = \sqrt{\sum_{j=1}^{n} (v_{ij} - v_j^-)^2}$$

5. **Bước 5: Tính Hệ số Tương đồng Tương đối (Closeness Coefficient $C_i$):**
   $$C_i = \frac{S_i^-}{S_i^+ + S_i^- + \epsilon} \in [0, 1]$$
   $$\text{Final Score (thang 100)} = \text{round}(C_i \times 100, 2)$$

#### Bảng Quy chuẩn Phân cấp Mức độ CĐS (Theo QĐ 1567):
| Thang điểm (100) | Cấp độ | Tên gọi | Mô tả đặc trưng theo QĐ 1567 |
| :---: | :---: | :---: | :--- |
| **0 – 10** | Cấp 1 | **Khởi động** | Doanh nghiệp chưa áp dụng công nghệ số trong hoạt động cốt lõi, nhận thức chuyển đổi số còn hạn chế. |
| **> 10 – 30** | Cấp 2 | **Xuất phát** | Bắt đầu thay thế quy trình thủ công, số hoá dữ liệu, sử dụng công cụ vận hành cơ bản để tăng hiệu suất. |
| **> 30 – 70** | Cấp 3 | **Tăng tốc** | Có các hệ thống số được tích hợp ở mức cơ bản, quy trình được tự động hoá một phần, liên kết phòng ban. |
| **> 70 – 90** | Cấp 4 | **Tối ưu** | Doanh nghiệp sử dụng dữ liệu để ra quyết định, tối ưu hoạt động vận hành và mô hình kinh doanh. |
| **> 90 – 100** | Cấp 5 | **Tinh anh** | Doanh nghiệp có mô hình số toàn diện, tổ chức linh hoạt, năng lực đổi mới sáng tạo liên tục trên nền tảng số. |

---

### 4.5. Phân hệ Trợ lý Chuyên gia Tư vấn CĐS & Sinh Báo cáo Tự động (Advisor Agent & Reporting)

Khi khảo sát hoàn thành, hệ thống tự động khởi chạy quy trình phân tích và tư vấn:

1. **Background Report Generator (`generateAdvisorReport`):**
   - Kích hoạt bất đồng bộ ngay sau khi hoàn tất khảo sát.
   - Tổng hợp toàn bộ hồ sơ doanh nghiệp, kết quả điểm TOPSIS, danh mục giải pháp đã/chưa triển khai.
   - Sinh báo cáo 6 phần hoàn chỉnh và lưu vào bảng `advisor_reports`.

2. **Đồ thị Trạng thái Advisor Graph (`advisorGraph`):**
   ```mermaid
   graph LR
       Start([START]) --> Supervisor[Advisor Supervisor Node\nPhân loại Intent: RAG vs ADVISOR_CHAT]
       Supervisor -->|Intent == RAG| RAG[Advisor RAG Node\nTra cứu văn bản pháp lý chuyên sâu]
       Supervisor -->|Intent == ADVISOR_CHAT| Chat[Advisor Chat Node\nTư vấn dựa trên Bộ nhớ lõi Báo cáo + Google Search]
       RAG --> End([END])
       Chat --> End([END])
   ```

3. **Advisor Chat Node với "Bộ nhớ lõi" (Core Memory):**
   - Sử dụng nội dung Báo cáo phân tích chuyên sâu đã sinh làm ngữ cảnh nền tảng (System Prompt Context).
   - Tích hợp công cụ `googleSearch: {}` để tìm kiếm thông tin thị trường, giải pháp công nghệ nhà cung cấp thực tế tại Việt Nam.

---

### 4.6. Phân hệ RAG & Vector Knowledge Base (pgvector & Google Embedding)

- **Quy trình chuẩn hóa dữ liệu pháp quy (`pre_processing_script.py`):**
  - Làm sạch văn bản Unicode chuẩn NFC.
  - Phân tách văn bản theo phân cấp pháp lý: Phần -> Chương -> Mục -> Điều -> Khoản -> Điểm.
  - Bóc tách danh mục giải pháp 25 ngành nghề kinh doanh từ Phụ lục III.
- **Mô hình Vector & Tìm kiếm:**
  - Embedding Model: `gemini-embedding-001` sinh vector 3072 chiều.
  - Lưu trữ: Bảng `documents` trên PostgreSQL Supabase với chỉ mục `hnsw (embedding vector_cosine_ops)`.
  - Hàm RPC tìm kiếm vector tương đồng:
    ```sql
    CREATE OR REPLACE FUNCTION match_documents(
      query_embedding TEXT,
      match_count INT DEFAULT 8
    )
    RETURNS TABLE (
      id UUID,
      content TEXT,
      metadata JSONB,
      similarity FLOAT
    )
    LANGUAGE plpgsql
    AS $$
    BEGIN
      RETURN QUERY
      SELECT
        d.id,
        d.content,
        d.metadata,
        1 - (d.embedding <=> query_embedding::vector) AS similarity
      FROM documents d
      ORDER BY d.embedding <=> query_embedding::vector
      LIMIT match_count;
    END;
    $$;
    ```

---

## 5. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE SCHEMA & DATA MODELS)

### 5.1. Sơ đồ Thực thể Quan hệ (Entity Relationship Diagram - ERD)

```mermaid
erDiagram
    users ||--o{ enterprises : "manages"
    enterprises ||--o{ surveys : "conducts"
    surveys ||--o{ survey_answers : "contains"
    surveys ||--o{ chat_messages : "records"
    surveys ||--o| certificates : "issues"
    surveys ||--o| advisor_reports : "generates"

    users {
        UUID id PK
        VARCHAR role
        VARCHAR email
        TIMESTAMP created_at
    }

    enterprises {
        UUID id PK
        UUID user_id FK
        VARCHAR tax_id UK "NOT NULL"
        VARCHAR name
        TEXT address
        INT industry_id
        VARCHAR size
        FLOAT location_lat
        FLOAT location_lng
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    surveys {
        UUID id PK
        UUID enterprise_id FK
        VARCHAR status "in_progress | completed"
        FLOAT raw_score
        FLOAT topsis_score
        INT dx_level "1 to 5"
        TIMESTAMP completed_at
        TIMESTAMP created_at
    }

    survey_answers {
        UUID id PK
        UUID survey_id FK
        VARCHAR question_id "1.1, 2.1, 7.1..."
        JSONB answer_data
        FLOAT answer_score
        BOOLEAN is_flagged_anomaly
        TIMESTAMP created_at
    }

    chat_messages {
        UUID id PK
        UUID survey_id FK
        VARCHAR role "user | assistant | system"
        TEXT content
        JSONB metadata
        TIMESTAMP created_at
    }

    certificates {
        UUID id PK
        UUID survey_id FK "UNIQUE"
        VARCHAR requester_name
        VARCHAR requester_email
        VARCHAR requester_phone
        VARCHAR otp_code
        TIMESTAMP otp_expires_at
        BOOLEAN is_verified
        TIMESTAMP issued_at
        TEXT certificate_url
        TIMESTAMP created_at
    }

    advisor_reports {
        UUID id PK
        UUID survey_id FK "UNIQUE"
        TEXT report_content
        VARCHAR dx_level_at_generation
        FLOAT topsis_score_at_generation
        TIMESTAMP created_at
    }

    documents {
        UUID id PK
        VARCHAR chroma_id
        TEXT content
        JSONB metadata
        VECTOR_3072 embedding
    }

    topsis_configs {
        SERIAL id PK
        JSONB criteria_weights
        JSONB dependency_matrix
        TIMESTAMP updated_at
    }
```

### 5.2. Đặc tả chi tiết các Bảng Dữ liệu (Tables Specification)

#### 1. Bảng `enterprises` (Thông tin Doanh nghiệp)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, default `gen_random_uuid()` | Khóa chính doanh nghiệp |
| `user_id` | `UUID` | `REFERENCES users(id) ON DELETE SET NULL` | Khóa ngoại liên kết tài khoản (nếu có) |
| `tax_id` | `VARCHAR(50)` | `UNIQUE NOT NULL` | Mã số thuế doanh nghiệp |
| `name` | `VARCHAR(255)` | | Tên pháp lý của doanh nghiệp |
| `address` | `TEXT` | | Địa chỉ trụ sở chính |
| `industry_id` | `INT` | | ID ngành nghề theo Phụ lục III (1-25) |
| `size` | `VARCHAR(50)` | | Quy mô doanh nghiệp (Siêu nhỏ, Nhỏ, Vừa) |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | default `NOW()` | Thời điểm tạo bản ghi |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | default `NOW()` | Thời điểm cập nhật cuối cùng (Trigger) |

#### 2. Bảng `surveys` (Phiên khảo sát)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, default `gen_random_uuid()` | Khóa chính cuộc khảo sát (survey_id) |
| `enterprise_id` | `UUID` | `REFERENCES enterprises(id) ON DELETE CASCADE` | Khóa ngoại liên kết doanh nghiệp |
| `status` | `VARCHAR(50)` | `CHECK (status IN ('in_progress', 'completed'))` | Trạng thái phiên khảo sát |
| `raw_score` | `FLOAT` | | Điểm tương đối TOPSIS ($C_i$) |
| `topsis_score` | `FLOAT` | | Điểm số chuẩn hóa quy đổi thang 100 |
| `dx_level` | `INT` | `CHECK (dx_level BETWEEN 1 AND 5)` | Cấp độ CĐS đạt được (1: Khởi động -> 5: Tinh anh) |
| `completed_at` | `TIMESTAMP WITH TIME ZONE` | | Thời điểm hoàn thành khảo sát |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | default `NOW()` | Thời điểm khởi tạo phiên |

#### 3. Bảng `survey_answers` (Câu trả lời chi tiết)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, default `gen_random_uuid()` | Khóa chính câu trả lời |
| `survey_id` | `UUID` | `REFERENCES surveys(id) ON DELETE CASCADE` | Khóa ngoại phiên khảo sát |
| `question_id` | `VARCHAR(50)` | `NOT NULL` | Mã câu hỏi (ví dụ: '1.1', '2.1', '7.1') |
| `answer_data` | `JSONB` | `NOT NULL` | Dữ liệu câu trả lời (chuỗi hoặc mảng chuỗi) |
| `answer_score` | `FLOAT` | | Điểm số quy đổi tương ứng với câu trả lời |
| `is_flagged_anomaly` | `BOOLEAN` | default `FALSE` | Cờ đánh dấu mâu thuẫn/bất thường |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | default `NOW()` | Thời điểm ghi nhận đáp án |
| *Ràng buộc duy nhất* | `UNIQUE (survey_id, question_id)` | | Đảm bảo mỗi câu hỏi chỉ có 1 bản ghi/phiên |

#### 4. Bảng `chat_messages` (Lịch sử hội thoại Chatbot)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, default `gen_random_uuid()` | Khóa chính tin nhắn |
| `survey_id` | `UUID` | `REFERENCES surveys(id) ON DELETE CASCADE` | Khóa ngoại phiên khảo sát |
| `role` | `VARCHAR(50)` | `CHECK (role IN ('user', 'assistant', 'system'))` | Vai trò phát ngôn |
| `content` | `TEXT` | `NOT NULL` | Nội dung tin nhắn |
| `metadata` | `JSONB` | | Lưu trữ nguồn RAG, cờ mâu thuẫn, token usage |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | default `NOW()` | Thời điểm gửi tin nhắn |

#### 5. Bảng `advisor_reports` (Báo cáo Phân tích Chuyên sâu)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, default `gen_random_uuid()` | Khóa chính báo cáo |
| `survey_id` | `UUID` | `REFERENCES surveys(id) ON DELETE CASCADE UNIQUE` | Khóa ngoại duy nhất 1-1 với cuộc khảo sát |
| `report_content` | `TEXT` | `NOT NULL` | Toàn văn báo cáo phân tích Markdown 6 phần |
| `dx_level_at_generation` | `VARCHAR(50)` | | Cấp độ CĐS tại thời điểm sinh báo cáo |
| `topsis_score_at_generation` | `FLOAT` | | Điểm TOPSIS tại thời điểm sinh báo cáo |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | default `NOW()` | Thời điểm tạo báo cáo |

#### 6. Bảng `certificates` (Cấp Giấy chứng nhận Điện tử)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, default `gen_random_uuid()` | Khóa chính chứng nhận |
| `survey_id` | `UUID` | `REFERENCES surveys(id) ON DELETE CASCADE UNIQUE` | Khóa ngoại liên kết duy nhất với khảo sát |
| `requester_name` | `VARCHAR(255)` | `NOT NULL` | Họ tên người đại diện nhận chứng nhận |
| `requester_email` | `VARCHAR(255)` | `NOT NULL` | Email nhận chứng nhận |
| `requester_phone` | `VARCHAR(50)` | `NOT NULL` | Số điện thoại liên hệ |
| `otp_code` | `VARCHAR(10)` | | Mã xác thực OTP |
| `otp_expires_at` | `TIMESTAMP WITH TIME ZONE` | | Thời điểm hết hạn của OTP |
| `is_verified` | `BOOLEAN` | default `FALSE` | Trạng thái đã xác thực OTP thành công |
| `issued_at` | `TIMESTAMP WITH TIME ZONE` | | Thời điểm chính thức cấp chứng nhận |
| `certificate_url` | `TEXT` | | Đường dẫn tải tài liệu PDF/Chứng nhận số |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | default `NOW()` | Thời điểm khởi tạo yêu cầu |

#### 7. Bảng `documents` (Lưu trữ Vector & Tri thức Pháp quy)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, default `gen_random_uuid()` | Khóa chính tài liệu |
| `chroma_id` | `VARCHAR(255)` | `UNIQUE` | ID định danh đối chiếu dữ liệu gốc |
| `content` | `TEXT` | `NOT NULL` | Nội dung đoạn văn bản pháp quy chunking |
| `metadata` | `JSONB` | | `doc_title`, `hierarchy_path`, `industry_slug` |
| `embedding` | `vector(3072)` | | Vector nhúng sinh bởi `gemini-embedding-001` |

---

## 6. THIẾT KẾ GIAO DIỆN & TRẢI NGHIỆM NGƯỜI DÙNG (FRONTEND & UI/UX DESIGN)

### 6.1. Kiến trúc Giao diện Dual-Pane / Split-View
Giao diện ứng dụng được thiết kế theo tỷ lệ phân chia màn hình tối ưu trải nghiệm tương tác:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  HEADER: [Logo SME-DX] [Tên Doanh nghiệp] [Cấp độ hiện tại] [Dark/Light]    │
├──────────────────────────────────────┬──────────────────────────────────────┤
│  LEFT PANE: TRỢ LÝ AI THÔNG MINH     │  RIGHT PANE: DYNAMIC FORM / RADAR    │
│  ┌────────────────────────────────┐  │  ┌────────────────────────────────┐  │
│  │ Lịch sử hội thoại Chat          │  │  │ Thanh Tiến độ Khảo sát (Groups)│  │
│  │ - Phản hồi từ AI với Markdown  │  │  ├────────────────────────────────┤  │
│  │ - Quick chips gợi ý trả lời    │  │  │ Bảng câu hỏi tương tác động    │  │
│  │ - Slot filling đồng bộ tức thì │  │  │ - Single-select (Radio)        │  │
│  ├────────────────────────────────┤  │  │ - Multi-select (Checkbox)      │  │
│  │ Khung nhập liệu tin nhắn:      │  │  │ - Giải pháp ngành Phụ lục 3    │  │
│  │ [Nhập tin nhắn...] [Gửi]       │  │  ├────────────────────────────────┤  │
│  │                                │  │  │ [NÚT: HOÀN THÀNH KHẢO SÁT]     │  │
│  └────────────────────────────────┘  │  └────────────────────────────────┘  │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

### 6.2. Chuyển đổi Trạng thái Giao diện (Survey View vs Result & Advisor View)
1. **Chế độ Khảo sát (`AppView = "survey"`):**
   - Người dùng thực hiện khảo sát qua tương tác Chat hoặc tích chọn Live Form.
   - Bảng câu hỏi tự động cuộn đến nhóm câu hỏi tương ứng (`current_group`).
   - Cung cấp nút *"Kiểm tra & Hoàn thành"* kích hoạt phân tích mâu thuẫn.
2. **Chế độ Kết quả & Cố vấn CĐS (`AppView = "result"`):**
   - **Cột Trái:** Chatbot tự động chuyển đổi sang vai trò **Trợ lý Cố vấn CĐS (Advisor)**, hỗ trợ giải đáp lộ trình, ngân sách, giải pháp công nghệ trên nền tảng báo cáo phân tích.
   - **Cột Phải:**
     - **Thẻ Xếp hạng:** Hiển thị Điểm TOPSIS tổng thể, Cấp độ CĐS đạt được (Badge màu sắc phong cách), mô tả vị thế doanh nghiệp.
     - **Biểu đồ Radar Chart:** Trực quan hóa điểm số chi tiết trên 7 trục tiêu chí so với chuẩn ngành.
     - **Báo cáo Phân tích Toàn diện:** Hiển thị 6 phần phân tích chuyên sâu với giao diện thẻ thông tin phân cấp (Bullet point cards).
     - **Module Cấp Chứng nhận:** Form đăng ký nhận Giấy chứng nhận CĐS điện tử kèm quy trình xác thực OTP bảo mật.

### 6.3. Biểu đồ Radar Chart & Trực quan hóa Chỉ số
Biểu đồ Radar được vẽ bằng SVG động thuần (Pure SVG) với các tính năng vượt trội:
- Thể hiện 7 đỉnh tương ứng với 7 chiều chuyển đổi số:
  1. Quy mô & Tiềm lực (Group 1)
  2. Hạ tầng Cloud & Số hóa (Group 2)
  3. Quản trị & Tự động hóa (Group 2.2, 2.3)
  4. An toàn thông tin (Group 2.4)
  5. Chiến lược & Nhận thức (Group 3)
  6. Sẵn sàng đầu tư & Động lực (Group 4 & 5)
  7. Giải pháp Chuyên ngành (Group 7 - Phụ lục III)
- Lớp đa giác điểm thực tế của doanh nghiệp (fill gradient, stroke dạ quang) lồng ghép với lớp lưới chuẩn mực cấp độ tiếp theo để chỉ rõ khoảng cách phát triển.

---

## 7. THIẾT KẾ GIAO DIỆN LẬP TRÌNH ỨNG DỤNG (API SPECIFICATIONS)

Toàn bộ các API được nhóm dưới tiền tố `/api`, sử dụng định dạng JSON cho cả Request và Response.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            TỔNG HỢP DANH MỤC API                            │
├────────┬──────────────────────────────────┬─────────────────────────────────┤
│ METHOD │ ENDPOINT                         │ CHỨC NĂNG CHÍNH                 │
├────────┼──────────────────────────────────┼─────────────────────────────────┤
│ POST   │ /api/session/start               │ Khởi tạo phiên khảo sát mới     │
│ GET    │ /api/session/:id                 │ Lấy thông tin phiên & điểm số   │
│ POST   │ /api/session/:id/response        │ Cập nhật câu trả lời live form  │
│ POST   │ /api/session/:id/check-conflicts │ Kiểm tra mâu thuẫn trước nộp bài│
│ POST   │ /api/session/:id/complete        │ Hoàn thành & tính điểm TOPSIS   │
│ POST   │ /api/session/:id/chat            │ Gửi tin nhắn tới AI Chatbot     │
│ GET    │ /api/session/:id/report          │ Lấy báo cáo phân tích Advisor   │
│ GET    │ /api/industries                  │ Danh sách 25 ngành nghề kinh doanh│
│ GET    │ /api/solutions/:industryId       │ Danh mục giải pháp theo ngành   │
│ GET    │ /api/tax-lookup/:taxCode         │ Tra cứu thông tin theo MST      │
│ GET    │ /api/completed-sessions          │ Danh sách phiên đã hoàn thành   │
└────────┴──────────────────────────────────┴─────────────────────────────────┘
```

### 7.1. Đặc tả Chi tiết các RESTful Endpoints

#### 1. `POST /api/session/start`
- **Mục đích:** Khởi tạo phiên khảo sát mới.
- **Request Body:**
  ```json
  {
    "tax_code": "0101234567",
    "company_name": "Công ty TNHH Công nghệ An Phát",
    "address": "Số 123 Đường Cầu Giấy, Hà Nội",
    "industry_id": 1,
    "main_field": "Bán lẻ"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "session_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "session": {
      "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "enterprise_id": "",
      "industry_id": 1,
      "tax_id": "0101234567",
      "enterprise_name": "Công ty TNHH Công nghệ An Phát",
      "status": "in_progress",
      "current_group": 1,
      "answers": {},
      "chatHistory": [
        {
          "role": "assistant",
          "content": "Xin chào đại diện doanh nghiệp Công ty TNHH Công nghệ An Phát!..."
        }
      ]
    }
  }
  ```

#### 2. `POST /api/session/:id/chat`
- **Mục đích:** Gửi tin nhắn hội thoại tương tác với AI (Survey hoặc Advisor mode).
- **Request Body:**
  ```json
  {
    "message": "Bên mình hiện có 35 nhân sự, doanh thu năm vừa rồi khoảng 7 tỷ VNĐ, đang dùng cloud của Viettel."
  }
  ```
- **Response (200 OK - Survey Mode):**
  ```json
  {
    "session": { "...session_object..." },
    "reply": "Em đã ghi nhận quy mô 35 nhân sự, doanh thu 7 tỷ và hạ tầng Viettel Cloud của bên mình!...",
    "extracted": [
      { "question_id": "1.1", "value": "10–49 người" },
      { "question_id": "1.2", "value": "5-10 tỷ" },
      { "question_id": "2.1", "value": ["Viettel"] }
    ],
    "detected_industry": 1,
    "detected_solutions": [],
    "suggested_options": ["Quy trình bán hàng thủ công", "Đã dùng phần mềm bán hàng POS"],
    "mode": "survey"
  }
  ```

#### 3. `POST /api/session/:id/check-conflicts`
- **Mục đích:** Kích hoạt động cơ kiểm tra mâu thuẫn 2 tầng trước khi nộp bài.
- **Response (200 OK):**
  ```json
  {
    "has_conflicts": true,
    "conflicts": [
      {
        "type": "infrastructure",
        "severity": "hard",
        "title": "Mâu thuẫn Cloud: Không dùng Cloud nhưng có giải pháp yêu cầu Cloud",
        "description": "Câu 2.1 khai báo 'Không sử dụng cloud', nhưng lại chọn giải pháp PMS Online...",
        "affected_questions": ["2.1", "7.1"]
      }
    ],
    "hard_conflicts_count": 1,
    "soft_conflicts_count": 0
  }
  ```

#### 4. `POST /api/session/:id/complete`
- **Mục đích:** Đóng phiên khảo sát, tính điểm TOPSIS đa tầng và kích hoạt sinh báo cáo ngầm.
- **Response (200 OK):**
  ```json
  {
    "status": "completed",
    "session": { "...session_object..." },
    "topsis": {
      "closeness_score": 0.5842,
      "final_score_100": 58.42,
      "g2_score": 0.6215,
      "g3_score": 0.5420,
      "dx_level": "Cấp 3: Tăng tốc",
      "level_description": "Doanh nghiệp có các hệ thống số được tích hợp ở mức cơ bản, quy trình được tự động hoá một phần.",
      "rank_name": "Tăng tốc"
    },
    "g2": 0.6215,
    "g3": 0.5420,
    "g7": 0.5000,
    "total_enterprises": 15
  }
  ```

---

## 8. CƠ CHẾ AN TOÀN, TIN CẬY & PHỤC HỒI SỰ CỐ (SECURITY & RESILIENCE)

### 8.1. Cơ chế Cascade Multi-Model LLM Fallback
Để giải quyết bài toán Rate Limit (HTTP 429), Hết hạn mức ngạch (RESOURCE_EXHAUSTED) hoặc Server AI quá tải (HTTP 503), hệ thống thiết lập chuỗi Fallback tự động trong hàm `generateContentWithFallback`:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     CASCADE MULTI-MODEL FALLBACK QUEUE                      │
├─────────────────────────────────────────────────────────────────────────────┤
│  1. Ưu tiên 1: gemini-3.1-flash-lite (Tốc độ cao, tối ưu chi phí & latency) │
│       │ (Nếu gặp lỗi 429 / 503 / Quota Exceeded / Service Unavailable)      │
│       ▼                                                                     │
│  2. Ưu tiên 2: gemini-3-flash (Mô hình tiêu chuẩn đa năng thế hệ mới)        │
│       │ (Nếu tiếp tục quá tải)                                              │
│       ▼                                                                     │
│  3. Ưu tiên 3: gemini-2.5-flash (Mô hình ổn định hiệu suất cao)             │
│       │ (Nếu tiếp tục quá tải)                                              │
│       ▼                                                                     │
│  4. Ưu tiên 4: gemini-2.5-flash-lite (Mô hình rút gọn độ trễ cực thấp)       │
│       │ (Nếu tiếp tục quá tải)                                              │
│       ▼                                                                     │
│  5. Ưu tiên 5: gemma-4-31b-it (Mô hình mã nguồn mở độc lập làm chốt chặn)   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.2. Cơ chế Lưu trữ Hybrid (Supabase + In-Memory Fallback)
Hệ thống sử dụng cơ chế bảo đảm khả năng vận hành liên tục (Zero Downtime Architecture):
- Khi có kết nối Supabase: Toàn bộ dữ liệu được chuẩn hóa và ghi bền vững xuống PostgreSQL (`enterprises`, `surveys`, `survey_answers`, `chat_messages`, `advisor_reports`).
- Khi chạy ở môi trường Offline/Demo hoặc lỗi cơ sở dữ liệu: Hệ thống tự động chuyển đổi trong suốt sang biến bộ nhớ toàn cục `SESSIONS`, đảm bảo người dùng không bị gián đoạn thao tác khảo sát.

---

## 9. HƯỚNG DẪN TRIỂN KHAI, VẬN HÀNH & ĐỊNH HƯỚNG MỞ RỘNG

### 9.1. Môi trường Thực thi & Biến môi trường
- **Môi trường yêu cầu:**
  - Node.js LTS v20.x trở lên.
  - Trình quản lý gói NPM v9.x trở lên.
  - Supabase Project kích hoạt tiện ích `pgvector`.
- **Cấu hình file `.env`:**
  ```env
  # Cổng dịch vụ
  PORT=3000
  NODE_ENV=development

  # Google Gemini API Key (Bắt buộc cho Agent & RAG)
  GEMINI_API_KEY="AIzaSy..."

  # Supabase Credentials (Lưu trữ bền vững & Vector Search)
  SUPABASE_URL="https://your-project.supabase.co"
  SUPABASE_ANON_KEY="eyJhbGciOi..."

  # Cấu hình Mô hình Tác tử (Tùy chọn ghi đè)
  SUPERVISOR_LLM="gemini-3.1-flash-lite"
  GRADER_LLM="gemini-3.1-flash-lite"
  SEARCH_GROUNDING_LLM="gemini-3.1-flash-lite"
  RAG_LLM="gemini-3.1-flash-lite"
  SURVEY_LLM="gemini-3.1-flash-lite"
  CONFLICT_LLM="gemini-3.1-flash-lite"
  ADVISOR_LLM="gemini-3.1-flash-lite"
  REPORT_GENERATOR_LLM="gemini-3.1-flash-lite"
  EMBEDDING_MODEL="gemini-embedding-001"
  ```

### 9.2. Quy trình Đóng gói & Khởi chạy (Build & Deployment)

```bash
# 1. Cài đặt toàn bộ thư viện dependencies
npm install

# 2. Khởi chạy môi trường phát triển (Hot reload)
npm run dev

# 3. Đóng gói cho môi trường Production (Vite React + esbuild Node.js CJS)
npm run build

# 4. Khởi chạy server Production độc lập
npm run start
```

### 9.3. Lộ trình Nâng cấp & Mở rộng Tương lai (Future Roadmap)
1. **Tích hợp Hàng đợi Xử lý Bất đồng bộ (Message Queue):** Sử dụng Redis / BullMQ để quản lý các tác vụ sinh báo cáo chuyên sâu khi lưu lượng đánh giá tăng đột biến.
2. **Xác thực Đăng nhập Doanh nghiệp (SSO & VNeID / Cổng Dịch vụ công):** Tích hợp xác thực danh tính số doanh nghiệp qua hệ thống định danh quốc gia.
3. **Mở rộng Đa ngôn ngữ:** Bổ sung tiếng Anh phục vụ các doanh nghiệp có vốn đầu tư nước ngoài (FDI).
4. **Tích hợp Chữ ký số & Xuất chứng nhận PDF chuẩn ISO:** Tự động ký số điện tử của cơ quan chủ quản lên Giấy chứng nhận chuyển đổi số.

---

*Tài liệu được biên soạn và bảo chứng bởi Đội ngũ Kiến trúc sư Hệ thống SME-DX.*
