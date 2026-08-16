import os
import sys
import time
import json
import csv
import pickle
from pathlib import Path
from typing import List, Dict
import docx
from dotenv import load_dotenv

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from supabase import create_client, Client

# Load environment variables
dotenv_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path)

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
SUPABASE_URL = os.environ.get("SUPABASE_URL", "").strip()
SUPABASE_ANON_KEY = os.environ.get("SUPABASE_ANON_KEY", "").strip()
# Service role key or anon key (using available key)
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", SUPABASE_ANON_KEY)

if not GEMINI_API_KEY:
    raise ValueError("❌ Thiếu GEMINI_API_KEY trong .env")
if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("❌ Thiếu SUPABASE_URL hoặc SUPABASE_KEY trong .env")

# Khởi tạo client
embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    google_api_key=GEMINI_API_KEY
)
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

TABLE_NAME = "documents_baseline"
RAW_DATA_DIR = Path(__file__).resolve().parents[1] / "data" / "raw_data"
CSV_METADATA_PATH = Path(__file__).resolve().parents[1] / "data" / "Danh_muc.csv"
OUTPUT_JSON = Path(__file__).resolve().parent / "baseline_rag_data.json"
PROGRESS_FILE = Path(__file__).resolve().parent / "baseline_progress.pkl"

# Rate Limit Config (gemini-embedding-001: 100 RPM, 30k TPM, 1000 RPD)
BATCH_SIZE = 25       # 25 chunks/batch ~ 6.500 - 7.500 tokens (an toàn < 30.000 TPM)
SLEEP_INTERVAL = 15   # 15s/batch ~ 4 RPM (an toàn < 100 RPM)

def load_csv_metadata(csv_path: Path) -> Dict[str, Dict]:
    metadata_map = {}
    if not csv_path.exists():
        return metadata_map
    with open(csv_path, mode='r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            file_name = row.get('Tên tệp', '').strip()
            if file_name:
                metadata_map[file_name] = {
                    "doc_id": row.get('Số hiệu', '').strip(),
                    "doc_title": row.get('Tiêu đề', '').strip(),
                    "issue_date": row.get('Ngày ban hành', '').strip(),
                    "doc_type": row.get('Loại văn bản', '').strip(),
                    "publisher": row.get('Cơ quan ban hành', '').strip(),
                    "effective_status": row.get('Tình trạng hiệu lực', '').strip(),
                }
    return metadata_map

def extract_raw_text_from_docx(file_path: Path) -> str:
    """Đọc toàn bộ văn bản thô từ file .docx không qua xử lý thẻ hay phân vùng."""
    doc = docx.Document(file_path)
    text_blocks = []
    
    for element in doc.element.body:
        if element.tag.endswith('p'):
            p = docx.text.paragraph.Paragraph(element, doc)
            if p.text.strip():
                text_blocks.append(p.text.strip())
        elif element.tag.endswith('tbl'):
            t = docx.table.Table(element, doc)
            for row in t.rows:
                row_texts = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_texts:
                    text_blocks.append(" | ".join(row_texts))
                    
    return "\n\n".join(text_blocks)

def prepare_baseline_chunks() -> List[Document]:
    """Tạo các chunks thô theo phương pháp truyền thống (RecursiveCharacterTextSplitter)."""
    csv_metadata = load_csv_metadata(CSV_METADATA_PATH)
    docx_files = list(RAW_DATA_DIR.glob("*.docx"))
    
    print(f"🔍 Tìm thấy {len(docx_files)} file raw .docx trong {RAW_DATA_DIR}")
    
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["\n\n", "\n", ". ", " ", ""]
    )
    
    all_documents = []
    json_export = []
    
    for docx_file in docx_files:
        filename = docx_file.name
        meta = csv_metadata.get(filename, {
            "doc_id": filename,
            "doc_title": filename,
            "doc_type": "Tài liệu",
            "publisher": "Chưa rõ",
            "effective_status": "Chưa rõ"
        })
        
        raw_text = extract_raw_text_from_docx(docx_file)
        raw_chunks = splitter.split_text(raw_text)
        
        print(f"  📄 File {filename}: {len(raw_chunks)} chunks thô.")
        
        for idx, chunk_text in enumerate(raw_chunks):
            chunk_id = f"baseline::{meta['doc_id']}::{idx}"
            chunk_metadata = {
                "chunk_id": chunk_id,
                "doc_id": meta["doc_id"],
                "doc_title": meta["doc_title"],
                "doc_type": meta["doc_type"],
                "publisher": meta["publisher"],
                "effective_status": meta["effective_status"],
                "method": "baseline_conventional"
            }
            doc = Document(page_content=chunk_text, metadata=chunk_metadata)
            all_documents.append(doc)
            json_export.append({
                "chunk_id": chunk_id,
                "content": chunk_text,
                "metadata": chunk_metadata
            })
            
    # Lưu ra JSON để phân tích phân phối token
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(json_export, f, ensure_ascii=False, indent=2)
        
    print(f"✅ Đã chuẩn bị tổng cộng {len(all_documents)} Baseline chunks.")
    print(f"💾 File JSON lưu tại: {OUTPUT_JSON}")
    return all_documents

def load_progress() -> int:
    if PROGRESS_FILE.exists():
        with open(PROGRESS_FILE, "rb") as f:
            return pickle.load(f)
    return 0

def save_progress(count: int):
    with open(PROGRESS_FILE, "wb") as f:
        pickle.dump(count, f)

def upsert_to_supabase(records: List[Dict]):
    return supabase.table(TABLE_NAME).upsert(records, on_conflict="chunk_id").execute()

def load_baseline_to_supabase(docs: List[Document]):
    """Nhúng và nạp vector vào Supabase với kiểm soát Rate Limit nghiêm ngặt."""
    processed = load_progress()
    print(f"📊 Tiến độ hiện tại: {processed}/{len(docs)} chunks.")
    
    if processed >= len(docs):
        print("✅ Tất cả Baseline chunks đã được nạp lên Supabase trước đó!")
        return
        
    remaining_docs = docs[processed:]
    total_batches = (len(remaining_docs) + BATCH_SIZE - 1) // BATCH_SIZE
    
    print(f"🚀 Bắt đầu nhúng {len(remaining_docs)} chunks còn lại ({total_batches} batches).")
    print(f"⏱️ Cấu hình: {BATCH_SIZE} chunks/batch | Nghỉ {SLEEP_INTERVAL}s/batch để bảo vệ Quota.\n")
    
    batch_count = 0
    for start in range(0, len(remaining_docs), BATCH_SIZE):
        batch_count += 1
        batch_docs = remaining_docs[start : start + BATCH_SIZE]
        batch_texts = [doc.page_content for doc in batch_docs]
        
        while True:
            try:
                print(f"⏳ [Batch {batch_count}/{total_batches}] Đang gửi embedding ({len(batch_texts)} chunks)...")
                batch_embeddings = embeddings.embed_documents(batch_texts)
                
                records = []
                for offset, (doc, emb) in enumerate(zip(batch_docs, batch_embeddings)):
                    meta = dict(doc.metadata or {})
                    records.append({
                        "chunk_id": meta.get("chunk_id", f"baseline_chunk_{processed + offset}"),
                        "content": doc.page_content,
                        "metadata": meta,
                        "embedding": emb
                    })
                    
                response = upsert_to_supabase(records)
                processed += len(batch_docs)
                save_progress(processed)
                
                print(f"  ✅ Thành công! Đã nạp {processed}/{len(docs)} chunks lên `{TABLE_NAME}`.")
                print(f"  💤 Nghỉ {SLEEP_INTERVAL}s trước batch tiếp theo...\n")
                time.sleep(SLEEP_INTERVAL)
                break
                
            except Exception as e:
                err_msg = str(e)
                print(f"  ⚠️ Gặp sự cố khi embed/nạp batch: {err_msg}")
                if "429" in err_msg or "RESOURCE_EXHAUSTED" in err_msg or "Quota" in err_msg:
                    print("  🛑 Chạm ngưỡng Rate Limit. Tạm dừng 60s để phục hồi token/phút...")
                    time.sleep(60)
                else:
                    print("  🔁 Thử lại sau 10s...")
                    time.sleep(10)

if __name__ == "__main__":
    docs = prepare_baseline_chunks()
    load_baseline_to_supabase(docs)
