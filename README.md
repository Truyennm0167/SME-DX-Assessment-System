# SME-DX Assessment System

> Hệ thống tự đánh giá và tư vấn mức độ chuyển đổi số (CĐS) cho doanh nghiệp nhỏ và vừa (SME) tại Việt Nam, bám sát **Quyết định số 1567/QĐ-BKHCN**, tích hợp kiến trúc **Multi-Agent AI (LangGraph)**, **RAG pháp lý (Supabase `pgvector`)**, động cơ **phát hiện mâu thuẫn lai**, và mô hình xếp hạng đa tiêu chí **TOPSIS 3 tầng**.

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-1.4-1C3C3C)
![Supabase](https://img.shields.io/badge/Supabase-pgvector-3ECF8E?logo=supabase&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-%40google%2Fgenai-4285F4?logo=google&logoColor=white)

---

## Mục lục

- [Tổng quan](#tổng-quan)
- [Tính năng chính](#tính-năng-chính)
- [Kiến trúc hệ thống & Multi-Agent AI](#kiến-trúc-hệ-thống--multi-agent-ai)
- [Mô hình chấm điểm TOPSIS 3 tầng](#mô-hình-chấm-điểm-topsis-3-tầng)
- [Kho tri thức pháp lý & Pipeline RAG](#kho-tri-thức-pháp-lý--pipeline-rag)
- [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
- [Hướng dẫn cài đặt & khởi chạy](#hướng-dẫn-cài-đặt--khởi-chạy)
- [Cấu hình biến môi trường](#cấu-hình-biến-môi-trường)
- [Các lệnh npm](#các-lệnh-npm)
- [REST API Endpoints](#rest-api-endpoints)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Kết quả thực nghiệm RAG (tiêu biểu)](#kết-quả-thực-nghiệm-rag-tiêu-biểu)
- [Xử lý sự cố thường gặp](#xử-lý-sự-cố-thường-gặp)
- [Tài liệu liên quan](#tài-liệu-liên-quan)

---

## Tổng quan

**SME-DX Assessment System** là ứng dụng Full-stack (Express + TypeScript ở backend, React + Vite + Tailwind CSS v4 ở frontend) hỗ trợ doanh nghiệp nhỏ và vừa Việt Nam:

1. Thực hiện tự đánh giá mức độ CĐS theo **Quyết định số 1567/QĐ-BKHCN** (Phụ lục I với 5 mục câu hỏi chung đang triển khai trên giao diện — **Mục 1 đến Mục 5**, 19 câu hỏi — cùng **Mục 7** gồm **25 ngành nghề hẹp** và **529 mã giải pháp công nghệ đặc thù** từ Phụ lục III).
2. Trao đổi tự nhiên với Trợ lý AI để tự động điền biểu mẫu (**slot-filling** hai chiều), nhận diện ngành nghề/giải pháp công nghệ và tra cứu căn cứ pháp lý.
3. Rà soát tính nhất quán giữa câu trả lời trên biểu mẫu và lời khai trong hội thoại trước khi nộp bài.
4. Tính điểm xếp hạng **TOPSIS 3 tầng**, phân cấp 5 mức độ CĐS, sinh **báo cáo phân tích chuyên sâu cá nhân hóa** và chuyển sang **Trợ lý Cố vấn CĐS (Advisor Agent)**.

---

## Tính năng chính

- **Khảo sát đồng bộ 2 chiều (Split-View):** Giao diện `/survey` kết hợp hộp chat AI thời gian thực và Dynamic Form; tự động trích xuất câu trả lời (cả câu chọn một và chọn nhiều), xử lý tùy chọn loại trừ (`Không sử dụng cloud`, `Không có`, `Không sử dụng`), gợi ý 2–3 lựa chọn tiếp theo, và hỗ trợ đính chính đáp án qua chat.
- **Tra cứu mã số thuế tự động:** Tích hợp VietQR API (`/api/tax-lookup/:taxCode`) để tự động điền tên và địa chỉ doanh nghiệp khi khởi tạo phiên khảo sát.
- **Phát hiện mâu thuẫn lai (Hybrid Conflict Detection):**
  - *Rule-based (`server/agents/conflict/rule-detector.ts`):* Kiểm tra xung đột hạ tầng (Cloud, AI/Analytics, Cybersecurity/Blockchain/Data Lake, Chatbot vs giải pháp `7.1`), chiến lược rỗng, sẵn sàng ảo, đầu tư mâu thuẫn (mức `hard`) và vi phạm quan hệ phụ thuộc giải pháp (mức `soft`).
  - *LLM contextual (`server/agents/conflict/llm-detector.ts`):* Đối chiếu trực tiếp lịch sử hội thoại với đáp án trên biểu mẫu khi hội thoại đủ ngữ cảnh (≥ 4 tin nhắn).
- **Chấm điểm & xếp hạng TOPSIS 3 tầng:** Đánh giá tương đối trên tập doanh nghiệp đã hoàn thành, tính điểm các trục G2 (Hạ tầng số), G3 (Nhận thức & Chiến lược), G7 (Giải pháp đặc thù ngành) và quy đổi sang 5 cấp độ CĐS.
- **Báo cáo CĐS & Advisor Agent:** Khi hoàn thành khảo sát, hệ thống tự động sinh báo cáo phân tích chuyên sâu (chạy ngầm, lưu tại bảng `advisor_reports`) làm bộ nhớ lõi cho **Advisor Graph** trên giao diện `/result`, giúp tư vấn lộ trình 0–6, 6–18, 18–36 tháng và giải đáp pháp lý chuyên sâu.
- **Cơ chế chịu lỗi đa tầng:**
  - *Cascade Multi-Model LLM Fallback:* Tự động chuyển tiếp mô hình khi gặp lỗi `429` / `503` / lỗi tạm thời theo thứ tự `gemini-3.1-flash-lite` → `gemini-3-flash` → `gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemma-4-31b-it` (tự động gỡ công cụ `googleSearch` khi fallback sang dòng `gemma*`).
  - *Lưu trữ kết hợp:* Sử dụng Supabase PostgreSQL làm nguồn dữ liệu chính, kèm bộ nhớ tạm `SESSIONS` khi chạy cục bộ thiếu cấu hình Supabase.
- **Trải nghiệm người dùng:** Hỗ trợ chế độ Sáng/Tối (Dark/Light mode), biểu đồ Radar trực quan hóa kết quả, khôi phục phiên khảo sát, danh sách phiên đã hoàn thành và hỗ trợ in/xuất báo cáo.

---

## Kiến trúc hệ thống & Multi-Agent AI

Hệ thống lựa chọn đồ thị **LangGraph** tương ứng theo trạng thái phiên khảo sát (`in_progress` hay `completed`):

### 1. Survey Graph (`status = "in_progress"`)

Định nghĩa tại [`server/agents/survey/graph.ts`](./server/agents/survey/graph.ts):

```mermaid
flowchart LR
    S(["START"]) --> Sup["Supervisor (Intent Router)"]
    Sup -- "RAG_SEARCH" --> Gr["Grader (pgvector + Chấm ngữ cảnh)"]
    Sup -- "SURVEY" --> Sv["Survey (Slot-filling & Gợi ý)"]
    Gr -- "YES (Đủ ngữ cảnh)" --> R["RAG (Trích dẫn pháp lý)"]
    Gr -- "NO (Thiếu ngữ cảnh)" --> SG["SearchGrounding (Google Search)"]
    R --> E(["END"])
    SG --> E
    Sv --> E
```

### 2. Advisor Graph (`status = "completed"`)

Định nghĩa tại [`server/agents/advisor/graph.ts`](./server/agents/advisor/graph.ts):

```mermaid
flowchart LR
    S(["START"]) --> AS["AdvisorSupervisor (Retrieve + Intent)"]
    AS -- "RAG" --> AR["RAG (Tra cứu pháp lý chuyên sâu)"]
    AS -- "ADVISOR_CHAT" --> AC["AdvisorChat (Báo cáo CĐS + Google Search)"]
    AR --> E(["END"])
    AC --> E
```

### 3. Luồng xử lý trước và sau khi nộp khảo sát

1. `POST /api/session/:id/check-conflicts` → kích hoạt `conflictNode` (Rule-based + LLM contextual) trả về danh sách mâu thuẫn `hard` / `soft`.
2. `POST /api/session/:id/complete` → cập nhật trạng thái `completed`, chạy `evaluateAllEnterprises()` tính điểm TOPSIS trên toàn bộ phiên đã hoàn thành, lưu vào Supabase, đồng thời kích hoạt nền `generateAdvisorReport()` để tạo báo cáo phân tích lưu vào bảng `advisor_reports`.
3. `GET /api/session/:id/report` → frontend truy vấn trạng thái sinh báo cáo (`generating` / `ready`).

---

## Mô hình chấm điểm TOPSIS 3 tầng

Cài đặt tại [`server/services/scoring.service.ts`](./server/services/scoring.service.ts) với chuẩn hóa vector, khoảng cách Euclidean đến nghiệm lý tưởng tốt nhất (PIS) và tệ nhất (NIS):

| Tầng | Thành phần | Trọng số | Cách tính |
| :--- | :--- | :---: | :--- |
| **Tầng 1 — Nhóm G2** (Hạ tầng & Công nghệ số) | `2.1` (max 7), `2.2` (max 4), `2.3` (max 3), `2.4` (max 10), `2.5` (max 15), `2.6` (max 4) | `0.15, 0.15, 0.25, 0.25, 0.10, 0.10` | Chuẩn hóa từng điểm về `[0, 1]` rồi chạy TOPSIS |
| **Tầng 1 — Nhóm G3** (Nhận thức & Chiến lược) | `3.1` (max 4), `3.2` (max 4), `3.3` (max 3), `3.4` (max 3) | Tỷ lệ theo điểm tối đa (`4/14, 4/14, 3/14, 3/14`) | Chạy TOPSIS trên điểm quy đổi thô |
| **Điểm G7** (Giải pháp đặc thù ngành) | Danh sách giải pháp ngành (`7.1`) | — | Giải pháp gốc: `+1.0`; giải pháp phụ thuộc: `+0.5`; chuẩn hóa `min(1.0, score / max_score)` |
| **Tầng 2 — Final Score** | `G2`, `G3`, `G7` | **G2: 30% · G3: 20% · G7: 50%** | Chạy TOPSIS chung cuộc, nhân `100` (làm tròn 2 chữ số) |

### Phân cấp 5 mức độ Chuyển đổi số (Phụ lục I — C.4.2, QĐ 1567)

| Ngưỡng điểm TOPSIS (thang 100) | Cấp độ | Mô tả |
| :---: | :--- | :--- |
| `0 – 10` | **Cấp 1: Khởi động** | Chưa áp dụng công nghệ số trong hoạt động cốt lõi, nhận thức CĐS còn hạn chế. |
| `> 10 – 30` | **Cấp 2: Xuất phát** | Bắt đầu thay thế quy trình thủ công, số hóa dữ liệu và dùng công cụ vận hành cơ bản. |
| `> 30 – 70` | **Cấp 3: Tăng tốc** | Các hệ thống số tích hợp ở mức cơ bản, quy trình được tự động hóa một phần. |
| `> 70 – 90` | **Cấp 4: Tối ưu** | Sử dụng dữ liệu để ra quyết định, tối ưu hoạt động và mô hình kinh doanh. |
| `> 90 – 100` | **Cấp 5: Tinh anh** | Mô hình số toàn diện, tổ chức linh hoạt, đổi mới sáng tạo liên tục. |

> **Lưu ý toán học (Cold Start):** Do TOPSIS chuẩn hóa theo tập mẫu doanh nghiệp đang có trong cơ sở dữ liệu, khi số lượng phiên hoàn thành còn quá ít (`N < 5`), điểm tương đối dễ bị suy biến (`N = 1` cho closeness `0`, `N = 2` phân cực `0` / `100`). Khi vận hành thực tế nên có sẵn tập dữ liệu tham chiếu đủ lớn (≥ 10 doanh nghiệp) để thứ hạng và cấp độ ổn định.

---

## Kho tri thức pháp lý & Pipeline RAG

Hệ thống tiền xử lý và đánh chỉ mục **16 văn bản quy phạm pháp luật & quyết định CĐS quốc gia** (chi tiết tại [`data_preprocessing/data/Danh_muc.csv`](./data_preprocessing/data/Danh_muc.csv)):

- **Chuyển đổi số & KHCN:** `148/2025/QH15` (Luật Chuyển đổi số), `1567/QĐ-BKHCN` (Bộ tiêu chí đánh giá CĐS doanh nghiệp), `57-NQ/TW`, `71/NQ-CP`, `749/QĐ-TTg`, `146/QĐ-TTg`, `826/QĐ-TTg` (Đề án 06 giai đoạn 2026–2030), `982/QĐ-TTg`.
- **Hỗ trợ SME & Pháp lý liên quan:** `04/2017/QH14` (Luật Hỗ trợ DNNVV), `80/2021/NĐ-CP`, `433/QĐ-TTg` (Đề án CĐS DNNVV 2026–2030), `20/2023/QH15` (Luật Giao dịch điện tử), `13/2023/NĐ-CP` (Bảo vệ dữ liệu cá nhân), `12/2022/TT-BTTTT` (An toàn hệ thống thông tin theo cấp độ), `08/2026/TT-BNV` (Hợp đồng lao động điện tử), `01/2026/UBTVQH16`.

**Pipeline xử lý (`data_preprocessing/`):**
1. [`data_preprocessing/pre_processing_script.py`](./data_preprocessing/pre_processing_script.py): Gắn thẻ cấu trúc XML (`<dieu>`, `<khoan>`, `<bang>`, `<industry>`...), chuẩn hóa bảng biểu Markdown giữ lặp lại tiêu đề cột và nhúng **Context Header** (số hiệu, cơ quan ban hành, đường dẫn phân cấp) vào từng đoạn văn bản (`data_preprocessing/data/processed_data/preprocessed_rag_data.json`).
2. [`data_preprocessing/embedding/embedding_pgvector.ipynb`](./data_preprocessing/embedding/embedding_pgvector.ipynb): Tạo embedding bằng `gemini-embedding-001` (vector **3.072 chiều**) và upsert vào bảng `documents` trên Supabase `pgvector`.
3. Runtime ([`server/services/rag.service.ts`](./server/services/rag.service.ts)): Tạo embedding cho câu hỏi bằng `EMBEDDING_MODEL` và truy vấn Top-8 tài liệu tương đồng cosine thông qua hàm RPC `match_documents`.

---

## Yêu cầu hệ thống

- **Node.js:** Phiên bản **v20 LTS trở lên** (khuyên dùng) kèm **npm**.
- **Supabase:** Một dự án Supabase hỗ trợ extension `pgvector`.
- **Google Gemini API Key:** Lấy từ [Google AI Studio](https://aistudio.google.com/).
- *(Tùy chọn)* **Python 3.x** nếu bạn muốn chạy lại script tiền xử lý văn bản (`python-docx`) hoặc notebook embedding/đánh giá RAG (`langchain`, `langchain-google-genai`, `supabase`, `python-dotenv`).

---

## Hướng dẫn cài đặt & khởi chạy

### 1. Clone mã nguồn và cài đặt thư viện

```bash
git clone https://github.com/Truyennm0167/SME-DX-Assessment-System.git
cd SME-DX-Assessment-System
npm install
```

### 2. Khởi tạo cơ sở dữ liệu trên Supabase

1. Đăng nhập vào [Supabase Dashboard](https://supabase.com/) và mở **SQL Editor**.
2. Tạo **New query**, dán toàn bộ nội dung tệp [`schema.sql`](./schema.sql) và nhấn **Run**.

Tệp `schema.sql` sẽ tự động tạo:
- Extension `vector` (`pgvector`).
- 9 bảng: `users`, `enterprises`, `surveys`, `survey_answers`, `chat_messages`, `certificates`, `topsis_configs`, `advisor_reports`, `documents` (`embedding vector(3072)` kèm chỉ mục **HNSW** `vector_cosine_ops`).
- Triggers tự động cập nhật `updated_at` cho `enterprises` và `topsis_configs`.
- Hàm RPC `match_documents(query_embedding TEXT, match_count INT)` phục vụ tìm kiếm vector cosine.

> **Lưu ý bảo mật:** Cuối tệp `schema.sql` hiện đang tắt Row Level Security (`DISABLE ROW LEVEL SECURITY`) để thuận tiện cho môi trường phát triển/demo khi kết nối bằng `anon` key. Trước khi triển khai môi trường production, hãy bật lại RLS và thiết lập policy phân quyền phù hợp.

### 3. Nạp dữ liệu vector cho RAG (tùy chọn nhưng khuyến nghị)

Mở và chạy [`data_preprocessing/embedding/embedding_pgvector.ipynb`](./data_preprocessing/embedding/embedding_pgvector.ipynb) để nhúng dữ liệu từ `data_preprocessing/data/processed_data/preprocessed_rag_data.json` lên bảng `documents` của Supabase. Nếu bỏ qua bước này, các câu hỏi pháp lý vẫn chạy bình thường nhưng `Grader` sẽ chuyển sang nhánh `SearchGrounding` (Google Search) do không tìm thấy tài liệu trong `pgvector`.

### 4. Tạo tệp `.env`

Tạo tệp `.env` ở thư mục gốc dự án (xem chi tiết từng biến ở mục bên dưới), sau đó khởi chạy:

```bash
npm run dev
```

Khi server sẵn sàng:

```text
[READY] SME-DX System Server is running on http://localhost:3000
```

Mở trình duyệt tại `http://localhost:3000` (ứng dụng SPA tự điều hướng giữa `/survey` và `/result`).

### 5. Build & chạy môi trường Production

```bash
npm run build
npm run start
```

Lệnh `npm run build` sẽ đóng gói frontend React vào `dist/` và bundle backend (`server.ts` → `dist/server.cjs`) bằng `esbuild`.

---

## Cấu hình biến môi trường

Toàn bộ biến môi trường được đọc tại [`server/config/env.ts`](./server/config/env.ts):

| Biến | Bắt buộc | Mặc định | Mô tả |
| :--- | :---: | :--- | :--- |
| `PORT` | Không | `3000` | Cổng lắng nghe của Express server. |
| `NODE_ENV` | Không | `development` | Chế độ chạy (`development` dùng Vite middleware; `production` phục vụ static từ `dist/`). |
| `GEMINI_API_KEY` | Khuyến nghị | `""` | Khóa API Google Gemini. Nếu để trống, ứng dụng chạy ở chế độ **Demo** (không gọi LLM thật). |
| `SUPABASE_URL` | Khuyến nghị | `""` | Project URL của Supabase (lấy trong *Project Settings → API*). |
| `SUPABASE_ANON_KEY` | Khuyến nghị | `""` | `anon public` key của Supabase. Nếu thiếu URL/Key, session được lưu tạm trong bộ nhớ (`SESSIONS`). |
| `SUPERVISOR_LLM` | Không | `gemini-3.1-flash-lite` | Model định tuyến ý định trong Survey Graph. |
| `GRADER_LLM` | Không | `gemini-3.1-flash-lite` | Model chấm điểm ngữ cảnh RAG (Survey Grader & Advisor Supervisor). |
| `SEARCH_GROUNDING_LLM` | Không | `gemini-3.1-flash-lite` | Model gọi Google Search Grounding khi thiếu dữ liệu RAG. |
| `RAG_LLM` | Không | `gemini-3.1-flash-lite` | Model tổng hợp câu trả lời pháp lý từ ngữ cảnh RAG. |
| `SURVEY_LLM` | Không | `gemini-3.1-flash-lite` | Model trích xuất slot-filling, ngành nghề và giải pháp (`surveyNode`). |
| `CONFLICT_LLM` | Không | `gemini-3.1-flash-lite` | Model phát hiện mâu thuẫn ngữ nghĩa giữa chat và form. |
| `ADVISOR_LLM` | Không | `gemini-3.1-flash-lite` | Model tư vấn chuyên sâu sau khảo sát (`advisorChatNode`). |
| `REPORT_GENERATOR_LLM` | Không | `gemini-3.1-flash-lite` | Model sinh báo cáo phân tích CĐS tự động. |
| `EMBEDDING_MODEL` | Không | `gemini-embedding-001` | Model tạo vector embedding cho truy vấn RAG (3.072 chiều). |
| `DISABLE_HMR` | Không | — | Đặt `true` để tắt Vite HMR/file watch (tùy chọn tại `vite.config.ts`). |

Mẫu `.env`:

```env
PORT=3000
NODE_ENV=development

# Google Gemini API
GEMINI_API_KEY="your-gemini-api-key"

# Supabase (PostgreSQL + pgvector)
SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_ANON_KEY="your-supabase-anon-key"

# Tùy chọn ghi đè model cho từng tác nhân (mặc định: gemini-3.1-flash-lite)
# SUPERVISOR_LLM="gemini-3.1-flash-lite"
# GRADER_LLM="gemini-3.1-flash-lite"
# SEARCH_GROUNDING_LLM="gemini-3.1-flash-lite"
# RAG_LLM="gemini-3.1-flash-lite"
# SURVEY_LLM="gemini-3.1-flash-lite"
# CONFLICT_LLM="gemini-3.1-flash-lite"
# ADVISOR_LLM="gemini-3.1-flash-lite"
# REPORT_GENERATOR_LLM="gemini-3.1-flash-lite"
# EMBEDDING_MODEL="gemini-embedding-001"
```

---

## Các lệnh npm

| Lệnh | Mô tả |
| :--- | :--- |
| `npm run dev` | Khởi chạy server phát triển tích hợp Express + Vite middleware (`tsx server.ts`). |
| `npm run lint` | Kiểm tra kiểu dữ liệu TypeScript toàn dự án (`tsc --noEmit`). |
| `npm run build` | Build frontend (`vite build`) và bundle backend (`dist/server.cjs` bằng `esbuild`). |
| `npm run start` | Khởi chạy bản production (`node dist/server.cjs`). |
| `npm run clean` | Xóa thư mục `dist` và tệp `server.js` tạm (`rm -rf dist server.js`). |

---

## REST API Endpoints

Tất cả route được gắn dưới tiền tố `/api` ([`server/routes/index.ts`](./server/routes/index.ts)). Các tham số `:id` đều được kiểm tra định dạng UUID qua middleware `validateUuidParam`.

| Method | Endpoint | Mô tả |
| :---: | :--- | :--- |
| `GET` | `/api/industries` | Lấy danh sách 25 ngành nghề hẹp theo Phụ lục III QĐ 1567. |
| `GET` | `/api/solutions/:industryId` | Lấy danh sách giải pháp công nghệ đặc thù của ngành nghề tương ứng. |
| `GET` | `/api/tax-lookup/:taxCode` | Tra cứu thông tin doanh nghiệp theo mã số thuế qua cổng VietQR. |
| `POST` | `/api/session/start` | Khởi tạo phiên khảo sát mới (`tax_code`, `company_name`, `address`, `main_field`, `industry_id`). |
| `GET` | `/api/completed-sessions` | Lấy danh sách các phiên khảo sát đã hoàn thành. |
| `GET` | `/api/session/:id` | Lấy thông tin phiên khảo sát (kèm điểm TOPSIS nếu đã hoàn thành). |
| `POST` | `/api/session/:id/response` | Cập nhật thủ công câu trả lời hoặc ngành nghề từ Dynamic Form. |
| `POST` | `/api/session/:id/chat` | Gửi tin nhắn hội thoại; tự động định tuyến sang **Survey Graph** (`in_progress`) hoặc **Advisor Graph** (`completed`). |
| `POST` | `/api/session/:id/check-conflicts` | Phân tích mâu thuẫn (`hard` / `soft`) trước khi nộp khảo sát. |
| `POST` | `/api/session/:id/complete` | Hoàn thành khảo sát, tính điểm TOPSIS 3 tầng và kích hoạt sinh báo cáo CĐS nền. |
| `GET` | `/api/session/:id/report` | Lấy báo cáo phân tích chuyên sâu (`status: "generating" \| "ready"`). |

---

## Cấu trúc thư mục

```text
SME-DX-Assessment-System/
├── server.ts                         # Entry point (import ./server/index.js)
├── server/
│   ├── index.ts                      # Khởi động HTTP server trên ENV.PORT
│   ├── app.ts                        # Khởi tạo Express, mount /api & Vite/static
│   ├── config/                       # ENV, Gemini client + fallback, Supabase client
│   ├── constants/                    # 25 ngành nghề, 529 giải pháp, câu hỏi, bảng điểm, luật mâu thuẫn
│   ├── routes/                       # Định nghĩa REST API endpoints
│   ├── controllers/                  # Xử lý request/response
│   ├── middlewares/                  # validateUuidParam, global errorHandler
│   ├── repositories/                 # Truy cập Supabase + in-memory fallback
│   ├── services/                     # rag.service, scoring.service (TOPSIS), advisor.service, tax.service
│   ├── agents/
│   │   ├── survey/                   # Survey LangGraph (Supervisor, Grader, RAG, SearchGrounding, Survey)
│   │   ├── advisor/                  # Advisor LangGraph (AdvisorSupervisor, RAG, AdvisorChat)
│   │   └── conflict/                 # conflictNode (rule-detector + llm-detector)
│   └── types/                        # Kiểu dữ liệu TypeScript cho Backend
├── src/
│   ├── main.tsx                      # Entry point React 19
│   ├── App.tsx                       # Giao diện SPA (/survey, /result), chat, radar chart, modal mâu thuẫn
│   ├── types.ts                      # Interface & dữ liệu câu hỏi Mục 1–5 (Phụ lục I)
│   └── index.css                     # Cấu hình Tailwind CSS v4 & theme Sáng/Tối
├── data_preprocessing/
│   ├── pre_processing_script.py      # Tiền xử lý XML/Markdown & Context Header cho văn bản pháp lý
│   ├── data/
│   │   ├── Danh_muc.csv              # Danh mục 16 văn bản quy phạm pháp luật
│   │   ├── raw_data/                 # Tài liệu gốc (.docx)
│   │   ├── clean_data/               # Tài liệu đã gắn thẻ chuẩn hóa (.docx)
│   │   └── processed_data/           # Dữ liệu JSON sẵn sàng nhúng vector
│   ├── embedding/
│   │   └── embedding_pgvector.ipynb  # Notebook embedding gemini-embedding-001 -> Supabase pgvector
│   └── experiments/                  # Thực nghiệm đối chứng RAG (Baseline vs Proposed XML) & báo cáo
├── schema.sql                        # SQL schema Supabase (9 bảng, pgvector, HNSW, match_documents)
├── vite.config.ts                    # Cấu hình Vite + React + Tailwind v4
├── tsconfig.json                     # Cấu hình TypeScript
├── SYSTEM_DESIGN_DOCUMENT.md         # Tài liệu thiết kế hệ thống chi tiết
├── Chapter_3.md                      # Tài liệu mô tả chương thực nghiệm/phương pháp
└── README_old.md                     # Hướng dẫn cũ (lưu trữ tham khảo)
```

---

## Kết quả thực nghiệm RAG (tiêu biểu)

Dựa trên báo cáo đối chứng tại [`data_preprocessing/experiments/BAO_CAO_KET_QUA_THUC_NGHIEM_RAG.md`](./data_preprocessing/experiments/BAO_CAO_KET_QUA_THUC_NGHIEM_RAG.md) (tập **120 câu hỏi** trên **16 văn bản pháp lý**, Top-5 retrieval, so sánh phương pháp phân đoạn thô **Baseline** `chunk_size=1000` với phương pháp gắn thẻ XML + Markdown Header + Context Header **Proposed**):

| Chỉ số | Baseline | Proposed XML | Thay đổi |
| :--- | :---: | :---: | :---: |
| **Context Precision** (RAGAS) | `0.867` | **`0.940`** | `+8.4%` |
| **Context Recall** (RAGAS) | `0.866` | **`0.937`** | `+8.2%` |
| **Faithfulness** (RAGAS) | `0.892` | **`0.950`** | `+6.5%` |
| **Answer Relevancy** (RAGAS) | `0.879` | **`0.943`** | `+7.3%` |
| **Ngữ cảnh có Metadata & Context Header** | `0.0%` | **`100.0%`** | `+100.0%` |
| **Định danh đúng luật khi không nêu tên luật** (33 câu) | `9.1%` | **`78.8%`** | `+69.7%` |
| **Tỷ lệ trích dẫn nguồn luật trong câu trả lời** | `21.7%` | **`80.0%`** | `+58.3%` |
| **Độ chính xác quan hệ phụ thuộc bảng biểu** (28 câu) | `82.1%` | **`96.4%`** | `+14.3%` |
| **Tỷ lệ câu trả lời vô danh** | `63.3%` | **`16.7%`** | `-46.7%` |
| **Tỷ lệ từ chối sai lệch** | `10.0%` | **`5.0%`** | `-5.0%` |

*(Ghi chú: Báo cáo thực nghiệm sử dụng cấu hình đánh giá `gemini-3.5-flash-lite`; cấu hình mặc định trong `server/config/env.ts` khi chạy ứng dụng là `gemini-3.1-flash-lite` và có thể ghi đè qua `.env`.)*

---

## Xử lý sự cố thường gặp

1. **Cổng `3000` đã được sử dụng:** Đặt biến `PORT=5000` (hoặc cổng bất kỳ) trong tệp `.env` rồi khởi động lại server (không cần sửa mã nguồn).
2. **Chatbot chỉ trả lời thông báo chế độ Demo:** Kiểm tra lại giá trị `GEMINI_API_KEY` trong `.env` (không dư khoảng trắng) và khởi động lại server.
3. **Gặp lỗi giới hạn quota / quá tải (`429`, `503`):** Hệ thống đã có cơ chế fallback tự động qua 5 model trong `server/config/gemini.ts`. Bạn cũng có thể cấu hình riêng từng biến `*_LLM` trong `.env`.
4. **Hoàn thành khảo sát báo `"Không có dữ liệu doanh nghiệp nào để tính toán TOPSIS"`:** Hàm `getAllCompletedSurveyScores()` hiện đọc danh sách phiên đã hoàn thành từ Supabase. Hãy đảm bảo đã điền `SUPABASE_URL`, `SUPABASE_ANON_KEY` và chạy [`schema.sql`](./schema.sql).
5. **Lỗi phân quyền RLS trên Supabase (`new row violates row-level security policy`):** Đảm bảo bạn đã chạy đầy đủ các câu lệnh ở cuối tệp [`schema.sql`](./schema.sql) (hoặc cấu hình policy phù hợp nếu bật RLS).
6. **Tra cứu mã số thuế không trả về dữ liệu:** Endpoint `/api/tax-lookup/:taxCode` phụ thuộc vào kết nối Internet tới cổng công khai `https://api.vietqr.io/v2/business/{taxCode}`; mã số thuế cần có ít nhất 10 ký tự. Bạn vẫn có thể nhập tay tên và địa chỉ doanh nghiệp để bắt đầu khảo sát.
7. **RAG luôn chuyển sang Google Search:** Kiểm tra xem bảng `documents` đã được nạp dữ liệu vector (3.072 chiều) chưa và hàm RPC `match_documents` đã tồn tại trong Supabase chưa.

---

## Tài liệu liên quan

- [Tài liệu Thiết kế Hệ thống Chi tiết (`SYSTEM_DESIGN_DOCUMENT.md`)](./SYSTEM_DESIGN_DOCUMENT.md)
- [Báo cáo Thực nghiệm Đối chứng RAG (`data_preprocessing/experiments/BAO_CAO_KET_QUA_THUC_NGHIEM_RAG.md`)](./data_preprocessing/experiments/BAO_CAO_KET_QUA_THUC_NGHIEM_RAG.md)
- [Schema Cơ sở dữ liệu Supabase (`schema.sql`)](./schema.sql)
- [Chương 3 — Phương pháp & Thực nghiệm (`Chapter_3.md`)](./Chapter_3.md)
- [Hướng dẫn cài đặt phiên bản cũ (`README_old.md`)](./README_old.md)
