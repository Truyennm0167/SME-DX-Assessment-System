# SME-DX Level: Hướng dẫn Cài đặt & Chạy ứng dụng locally (trên máy tính cá nhân)

Tài liệu này hướng dẫn chi tiết cách tải, cấu hình và khởi chạy ứng dụng **SME-DX** (Hệ thống Khảo sát & Trợ lý Chuyên gia phân tích Chuyển đổi số doanh nghiệp) trực tiếp trên máy tính cá nhân của bạn (Local Environment).

Dự án này sử dụng kiến trúc **Full-stack (Express.js + Vite + React + TypeScript)**, trong đó:
- **Backend (Express + TypeScript):** Chạy và xử lý các API lưu trữ phiên khảo sát bền vững lưu trữ qua **Supabase database** (qua `@supabase/supabase-js` SDK), đồng thời kết nối trực tiếp với **Google Gemini API** (`@google/genai` SDK) để cung cấp Trợ lý ảo AI phân tích Slot-Filling và kiểm tra dữ liệu chéo tiện lợi.
- **Frontend (Vite + React + Tailwind CSS + motion):** Cung cấp giao diện Dynamic Form khảo sát 7 nhóm tiêu chí, biểu đồ Radar so sánh chỉ số tương đồng TOPSIS trực quan, và hộp chat tương tác thời gian thực với AI, đồng bộ mượt mà ở cả phiên bản Desktop lẫn Mobile.

---

## 1. Yêu cầu Hệ thống (Prerequisites)

Hãy đảm bảo máy tính của bạn đã cài đặt các công cụ sau trước khi bắt đầu:
1. **Node.js**: Phiên bản **LTS v18** hoặc **v20+** (Khuyên dùng v20.x trở lên).
   - *Kiểm tra bằng cách chạy lệnh:* `node -v` trong Terminal/Command Prompt.
2. **NPM**: Đi kèm với cài đặt Node.js.
   - *Kiểm tra bằng cách chạy lệnh:* `npm -v`

---

## 1.1 Khởi tạo Bảng dữ liệu trên Supabase

Để lưu dữ liệu lâu dài và an toàn lên mây, hãy làm theo các bước sau để thiết lập bảng trên dự án Supabase của bạn:

1. Đăng nhập vào [Supabase](https://supabase.com/) và truy cập vào trang quản trị Dự án (Dashboard) của bạn.
2. Bấm vào mục **SQL Editor** ở thanh menu bên trái.
3. Bấm **New query**, sao chép đoạn mã SQL dưới đây và dán vào, sau đó bấm **Run**:

```sql
-- Tạo bảng survey_sessions lưu trữ phiên đánh giá khảo sát DX
create table public.survey_sessions (
  id text primary key,
  industry_id integer,
  tax_code text not null,
  company_name text not null,
  survey_status text check (survey_status in ('IN_PROGRESS', 'COMPLETED')),
  current_group integer,
  answers jsonb default '{}'::jsonb,
  chat_history jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Bật tính năng Row Level Security (RLS) để bảo vệ bảng nếu dự định sử dụng Client-side direct connection
alter table public.survey_sessions enable row level security;

-- Tạo chính sách cho phép đọc/ghi dữ liệu (All access) cho anonymous key hoặc service key
create policy "Allow all operations for anon key"
on public.survey_sessions
for all
to anon, authenticated
using (true)
with check (true);
```

---

## 2. Hướng dẫn Từng Bước Cài đặt dự án

### Bước 2.1: Tải mã nguồn về máy tính
Nếu bạn tải dự án dưới dạng tệp tin nén **ZIP** từ AI Studio:
1. Giải nén tệp tin ZIP vừa tải xuống vào một thư mục trên máy tính của bạn (ví dụ: `C:\MyProjects\sme-dx`).
2. Mở cửa sổ dòng lệnh (Terminal / Command Prompt / Git Bash) và di chuyển vào thư mục dự án:
   ```bash
   cd path/to/your/sme-dx
   ```

### Bước 2.2: Cài đặt tất cả thư viện Dependencies
Tại thư mục gốc chứa file `package.json`, chạy lệnh cài đặt để tự động populate thư mục `node_modules`:
```bash
npm install
```
Lệnh này sẽ tiến hành cài đặt toàn bộ các thư viện cốt lõi như `react`, `vite`, `express`, `@google/genai`, `@supabase/supabase-js`, `motion`, `lucide-react`, và các công cụ biên dịch phát triển như `esbuild`, `tsx`, `typescript` cần thiết.

---

## 3. Cấu hình Biến môi trường (Environment Variables)

Hộp chat trợ lý AI yêu cầu một **Gemini API Key**, đồng thời kết nối lưu trữ bền vững yêu cầu Supabase URL và Anon Key.

1. Bạn nhân bản hoặc đổi tên tệp `.env.example` ở thư mục gốc thành `.env`:
   - *Trên Windows Command Prompt:* `copy .env.example .env`
   - *Trên Linux / macOS / Git Bash:* `cp .env.example .env`
2. Mở file `.env` bằng trình soạn thảo văn bản (VS Code, Notepad, v.v.) và điền các giá trị của bạn:

```env
# Khoá API Gemini (Nếu không điền, ứng dụng sẽ tự động chuyển sang chế độ Demo thử nghiệm giả lập)
GEMINI_API_KEY="MÃ_API_KEY_CỦA_BẠN"

# Đường dẫn ứng dụng cục bộ
APP_URL="http://localhost:3000"

# Khoá kết nối cơ sở dữ liệu Supabase (Nếu thiếu, ứng dụng sẽ chạy ở chế độ In-memory tạm thời)
SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_ANON_KEY="your-anon-public-key"
```

### Làm thế nào để lấy khóa Supabase credentials?
1. Đăng nhập vào trang quản trị Supabase.
2. Chọn dự án tương thích của bạn.
3. Đi tới mục **Project Settings** (biểu tượng bánh răng) -> Chọn **API**.
4. Bạn sẽ tìm thấy **Project URL** và **anon public** API key đặt tại đây. Hãy sao chép chúng sang tệp `.env` cục bộ.

### Làm thế nào để lấy khóa Gemini API miễn phí?
1. Truy cập vào cổng phát triển [Google AI Studio](https://aistudio.google.com/).
2. Đăng nhập bằng tài khoản Google của bạn.
3. Nhấp vào nút **"Get API key"** ở góc trên bên trái, sau đó tạo một khóa API mới và sao chép nó dán vào file `.env` như cấu trúc trên.

---

## 4. Chạy ứng dụng dưới môi trường Phát triển (Development Mode)

Để khởi chạy máy chủ phát triển tiện ích hỗ trợ cập nhật thay đổi trực tiếp (Hot-reload cho mã nguồn):

Chạy lệnh:
```bash
npm run dev
```

**Kết quả màn hình sẽ hiển thị:**
```text
[READY] SME-DX System Server is running on http://localhost:3000
```

Bây giờ, bạn mở trình duyệt web bất kỳ và truy cập địa chỉ:
👉 **[http://localhost:3000](http://localhost:3000)** để sử dụng ứng dụng ngay lập tức!

---

## 5. Biên dịch & Chạy môi trường Sản xuất (Production Mode)

Khi bạn muốn đóng gói tối ưu hóa ứng dụng để phân phối cài đặt với tốc độ nhanh nhất hoặc triển khai lên máy chủ VPS / Cloud:

### Bước 5.1: Build ứng dụng
```bash
npm run build
```
Lệnh này sẽ thực hiện song song hai công việc:
1. Đóng gói mã nguồn Frontend (React) thành các tệp tin HTML/JS/CSS tĩnh tối ưu hóa đặt trong thư mục `dist/`.
2. Sử dụng `esbuild` biên dịch file backend TypeScript `server.ts` thành một file mã nguồn chạy CJS duy nhất tại tệp phát hành `dist/server.cjs`.

### Bước 5.2: Khởi chạy Production
Sau khi hoàn thành biên dịch, khởi hành máy chủ sản xuất độc lập bằng lệnh:
```bash
npm run start
```
Ứng dụng sẽ chạy ở phiên bản tối ưu tại địa chỉ `http://localhost:3000`.

---

## 6. Sơ lược Cấu trúc Mã nguồn Dự án

Để bạn có thể dễ dàng bảo trì hoặc mở rộng mã nguồn cục bộ:
- `server.ts`: Trục cột sống của Backend Express. Chứa dữ liệu 25 ngành nghề của Phụ lục III, xử lý logic TOPSIS, và tích hợp các prompt phân tích của Gemini API.
- `/src/App.tsx`: Giao diện ứng dụng chính (Single-page app). Phụ trách vẽ các mốc chỉ số, quản lý trạng thái form, đồng bộ hóa điểm số tương đồng TOPSIS thời gian thực, hiển thị hộp chat tương thích động mượt mà.
- `/src/index.css`: Lưu trữ toàn bộ các tùy biến màu sắc, kiểu nền sáng/tối (Dark/Light mode) và các hiệu ứng cấu hình Tailwind CSS thế hệ mới.
- `/src/types.ts`: Khai báo cấu trúc các Type, Interface của hệ thống khảo sát 7 nhóm tiêu chí, biểu đồ radar và lịch sử chat.

---

## 7. Giải quyết một số vấn đề thường gặp (Troubleshooting)

### Lỗi 1: Cổng `3000` đã có ứng dụng khác sử dụng (Port in Use)
Nếu máy tính của bạn đã có một ứng dụng chạy ở cổng 3000, bạn có thể dễ dàng thay đổi cổng của ứng dụng này bằng cách:
1. Mở file `server.ts`.
2. Sửa lại dòng cấu hình hằng số cổng (ví dụ sửa dòng `const PORT = 3000;` thành `const PORT = 5000;` hoặc một số cổng bất kỳ tùy thích).
3. Khởi chạy lại lệnh `npm run dev`.

### Lỗi 2: Trò chuyện không phản hồi bằng Trợ lý AI thực sự
- Hãy kiểm tra xem mã khóa trong file `.env` đã chính xác chưa và đảm bảo không có khoảng trắng thừa.
- Đảm bảo kết nối internet cá nhân của bạn ổn định để Backend có thể tiếp cận API tới máy chủ của Google thành công.
- Kiểm tra bảng điều khiển Terminal log đang chạy ở nền xem có thông báo lỗi chi tiết nào trả về từ máy chủ Gemini hay không.

---
Chúc bạn trải nghiệm chạy ứng dụng cục bộ thành công! Nếu cần thêm sự trợ giúp, vui lòng liên hệ!
