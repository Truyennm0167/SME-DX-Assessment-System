-- schema.sql (Sửa đổi)
-- Kích hoạt extension pgvector (Bắt buộc cho RAG và lưu embedding)
CREATE EXTENSION IF NOT EXISTS vector;

-- 1. BẢNG USERS (Mở rộng từ auth.users của Supabase)
-- Lưu ý: Supabase quản lý user ở auth.users, bảng này dùng để lưu role và thông tin thêm
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('sme', 'officer', 'admin')),
  email VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. BẢNG ENTERPRISES (Doanh nghiệp)
-- Cập nhật: Thêm tax_id, address để hỗ trợ API tự động điền thông tin
CREATE TABLE enterprises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  tax_id VARCHAR(50) UNIQUE NOT NULL, -- Mã số thuế (Bắt buộc)
  name VARCHAR(255),                  -- Điền tự động từ API
  address TEXT,                       -- Điền tự động từ API
  industry_id INT,
  size VARCHAR(50),
  location_lat FLOAT,
  location_lng FLOAT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. BẢNG SURVEYS (Khảo sát)
CREATE TABLE surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enterprise_id UUID REFERENCES enterprises(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  raw_score FLOAT,
  topsis_score FLOAT,
  dx_level INT, -- 1: Khởi động, 2: Xuất phát, 3: Tăng tốc, 4: Tối ưu, 5: Tinh anh
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. BẢNG SURVEY_ANSWERS (Câu trả lời chi tiết được AI trích xuất hoặc user tick)
CREATE TABLE survey_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
  question_id VARCHAR(50) NOT NULL,
  answer_data JSONB NOT NULL,
  answer_score FLOAT,  -- Điểm số quy đổi từ câu trả lời (theo bảng quy đổi điểm)
  is_flagged_anomaly BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (survey_id, question_id)
);

-- Migration: Thêm cột answer_score nếu bảng đã tồn tại
-- ALTER TABLE survey_answers ADD COLUMN IF NOT EXISTS answer_score FLOAT;

-- 4B. BẢNG CHAT_MESSAGES (Lịch sử hội thoại)
-- Quản lý toàn bộ lịch sử chat giữa Đại diện doanh nghiệp và Agentic AI trong suốt phiên khảo sát/tư vấn
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB, -- Lưu thêm thông tin như token usage, các nguồn tài liệu RAG đã trích dẫn, cờ báo mâu thuẫn...
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. BẢNG CERTIFICATES (Cấp giấy chứng nhận - Bổ sung mới)
-- Quản lý quy trình điền thông tin, xác thực OTP và cấp chứng nhận
CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE UNIQUE,
  requester_name VARCHAR(255) NOT NULL,
  requester_email VARCHAR(255) NOT NULL,
  requester_phone VARCHAR(50) NOT NULL,
  otp_code VARCHAR(10),                             -- Mã OTP (Được hash hoặc lưu tạm)
  otp_expires_at TIMESTAMP WITH TIME ZONE,          -- Thời gian hết hạn OTP
  is_verified BOOLEAN DEFAULT FALSE,                -- Trạng thái xác thực OTP
  issued_at TIMESTAMP WITH TIME ZONE,               -- Thời gian cấp chứng nhận
  certificate_url TEXT,                             -- Link tải PDF
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. BẢNG TOPSIS_CONFIGS (Cấu hình trọng số TOPSIS)
CREATE TABLE topsis_configs (
  id SERIAL PRIMARY KEY,
  criteria_weights JSONB NOT NULL,
  dependency_matrix JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. BẢNG DOCUMENTS (Lưu trữ Vector để RAG)
-- Cập nhật: Tối ưu để chuyển dữ liệu (migrate) từ ChromaDB sang
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chroma_id VARCHAR(255) UNIQUE,   -- Lưu lại ID gốc của ChromaDB để dễ đồng bộ/đối chiếu
  content TEXT NOT NULL,
  metadata JSONB,
  
  -- LƯU Ý QUAN TRỌNG: 
  -- Số 768 ở đây là số chiều (dimension) của embedding model. 
  -- Nếu ChromaDB của bạn dùng model khác (ví dụ: all-MiniLM-L6-v2 là 384, OpenAI text-embedding-3-small là 1536),
  -- BẠN PHẢI SỬA SỐ 768 THÀNH SỐ TƯƠNG ỨNG TRƯỚC KHI CHẠY LỆNH NÀY.
  embedding vector(768) 
);

alter table documents
alter column embedding type vector(3072);

-- TẠO INDEX CHO VECTOR SEARCH (Tối ưu tốc độ truy vấn)
-- Sử dụng thuật toán HNSW (Hierarchical Navigable Small World) của pgvector
CREATE INDEX on documents USING hnsw (embedding vector_cosine_ops);

-- Xóa HNSW index lỗi (nếu có)
DROP INDEX IF EXISTS documents_embedding_idx;

-- Tạo lại bằng IVFFlat Index (Thay 100 bằng số lists phù hợp với số lượng data của bạn)
-- CREATE INDEX ON documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- ==========================================
-- TẠO TRIGGERS TỰ ĐỘNG CẬP NHẬT `updated_at`
-- ==========================================
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_enterprises_modtime
BEFORE UPDATE ON enterprises
FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

CREATE TRIGGER update_topsis_configs_modtime
BEFORE UPDATE ON topsis_configs
FOR EACH ROW EXECUTE PROCEDURE update_modified_column();


-- ============================================================================
-- RPC function cho vector similarity search
-- Dùng bởi server/retrieve.ts để truy vấn documents bằng pgvector
-- ============================================================================
-- Chạy SQL này trên Supabase SQL Editor (hoặc migration)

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
    -- Cosine similarity: 1 - cosine distance
    1 - (d.embedding <=> query_embedding::vector) AS similarity
  FROM documents d
  ORDER BY d.embedding <=> query_embedding::vector
  LIMIT match_count;
END;
$$;


-- 8. BẢNG ADVISOR_REPORTS (Báo cáo phân tích chuyên sâu CĐS)
-- Lưu trữ "bộ nhớ lõi" cho Agent Advisor — sinh tự động 1 lần khi hoàn thành khảo sát
CREATE TABLE advisor_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE UNIQUE,
  report_content TEXT NOT NULL,
  dx_level_at_generation VARCHAR(50),
  topsis_score_at_generation FLOAT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- VÔ HIỆU HÓA ROW LEVEL SECURITY (RLS) ĐỂ TRÁNH LỖI PHÂN QUYỀN TRÊN SUPABASE
-- Hãy chạy các lệnh này trong SQL Editor của Supabase để sửa lỗi "new row violates row-level security policy"
-- ============================================================================
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE enterprises DISABLE ROW LEVEL SECURITY;
ALTER TABLE surveys DISABLE ROW LEVEL SECURITY;
ALTER TABLE survey_answers DISABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE certificates DISABLE ROW LEVEL SECURITY;
ALTER TABLE topsis_configs DISABLE ROW LEVEL SECURITY;
ALTER TABLE documents DISABLE ROW LEVEL SECURITY;
ALTER TABLE advisor_reports DISABLE ROW LEVEL SECURITY;

