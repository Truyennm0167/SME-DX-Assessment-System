import os
import sys
import time
import json
from pathlib import Path
from typing import List, Dict, Any
import pandas as pd
from dotenv import load_dotenv

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from supabase import create_client, Client
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

# Load env
dotenv_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path)

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
SUPABASE_URL = os.environ.get("SUPABASE_URL", "").strip()
SUPABASE_ANON_KEY = os.environ.get("SUPABASE_ANON_KEY", "").strip()
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", SUPABASE_ANON_KEY)

if not GEMINI_API_KEY or not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("❌ Thiếu GEMINI_API_KEY, SUPABASE_URL hoặc SUPABASE_KEY trong .env")

# Init clients
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    google_api_key=GEMINI_API_KEY
)

# Khởi tạo Generator LLM (Gemini 3.5 Flash Lite)
llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    temperature=0,
    google_api_key=GEMINI_API_KEY
)

PROMPT_TEMPLATE = ChatPromptTemplate.from_messages([
    ("system", "Bạn là một trợ lý pháp lý chuyên gia về chuyển đổi số cho doanh nghiệp Việt Nam. "
               "Hãy trả lời câu hỏi dưới đây một cách chính xác, đầy đủ và TRUNG THỰC dựa trên các đoạn tài liệu ngữ cảnh được cung cấp. "
               "Nếu tài liệu không chứa đủ thông tin để trả lời, hãy nêu rõ 'Tài liệu được cung cấp không đủ thông tin để trả lời câu hỏi này' thay vì tự suy đoán."),
    ("human", "Tài liệu ngữ cảnh:\n---------------------\n{context}\n---------------------\n\nCâu hỏi: {question}\n\nCâu trả lời chi tiết:")
])

rag_chain = PROMPT_TEMPLATE | llm | StrOutputParser()

EXPERIMENTS_DIR = Path(__file__).resolve().parent
TESTSET_PATH = EXPERIMENTS_DIR / "golden_testset_new.json"
OUTPUT_CSV = EXPERIMENTS_DIR / "results_comparison.csv"
OUTPUT_JSON = EXPERIMENTS_DIR / "results_detailed.json"
SUMMARY_JSON = EXPERIMENTS_DIR / "metrics_summary.json"

TOP_K = 5

def retrieve_baseline(query_embedding: List[float], top_k: int = TOP_K) -> List[str]:
    """Truy vấn Top-K chunks từ bảng documents_baseline trên Supabase."""
    try:
        res = supabase.rpc("match_baseline_documents", {
            "query_embedding": query_embedding,
            "match_count": top_k
        }).execute()
        if res.data:
            return [row["content"] for row in res.data if row.get("content")]
    except Exception as e:
        print(f"  ⚠️ Lỗi khi gọi match_baseline_documents: {e}")
    return []

def retrieve_proposed(query_embedding: List[float], top_k: int = TOP_K) -> List[str]:
    """Truy vấn Top-K chunks từ bảng documents (phương pháp đề xuất) trên Supabase."""
    try:
        # Thử gọi match_proposed_documents trước, nếu chưa có thì fallback match_documents
        try:
            res = supabase.rpc("match_proposed_documents", {
                "query_embedding": query_embedding,
                "match_count": top_k
            }).execute()
        except Exception:
            res = supabase.rpc("match_documents", {
                "query_embedding": query_embedding,
                "match_count": top_k
            }).execute()
            
        if res.data:
            return [row["content"] for row in res.data if row.get("content")]
    except Exception as e:
        print(f"  ⚠️ Lỗi khi gọi match_proposed_documents/match_documents: {e}")
    return []

def run_experiment(limit: int = None):
    with open(TESTSET_PATH, "r", encoding="utf-8") as f:
        testset = json.load(f)
        
    if limit:
        testset = testset[:limit]
        
    print(f"🎯 Bắt đầu thực nghiệm RAG trên {len(testset)} câu hỏi Benchmark...")
    print(f"🔒 Kiểm soát Rate Limit: Mỗi câu hỏi chỉ Embed 1 LẦN cho cả 2 nhánh (Tổng cộng {len(testset)} API requests).\n")
    
    baseline_records = []
    proposed_records = []
    comparison_table = []
    
    for idx, item in enumerate(testset):
        q_id = item["id"]
        category = item["category"]
        question = item["question"]
        ground_truth = item["ground_truth_answer"]
        gt_contexts = item.get("ground_truth_contexts", [])
        
        print(f"🔍 [{idx + 1}/{len(testset)}] ({q_id} - {category}) {question[:60]}...")
        
        # 1. Tạo Query Embedding đúng 1 LẦN duy nhất
        try:
            q_emb = embeddings.embed_query(question)
        except Exception as e:
            print(f"  ⚠️ Lỗi embedding câu hỏi: {e}. Tạm dừng 10s...")
            time.sleep(10)
            q_emb = embeddings.embed_query(question)
            
        # 2. Retrieve song song cho cả 2 nhánh
        contexts_baseline = retrieve_baseline(q_emb, TOP_K)
        contexts_proposed = retrieve_proposed(q_emb, TOP_K)
        
        # 3. Sinh câu trả lời cho nhánh Baseline
        context_str_base = "\n\n---\n\n".join(contexts_baseline) if contexts_baseline else "Không tìm thấy tài liệu phù hợp."
        try:
            ans_baseline = rag_chain.invoke({"context": context_str_base, "question": question})
        except Exception as e:
            print(f"  ⚠️ Lỗi sinh câu trả lời Baseline: {e}")
            ans_baseline = "Lỗi sinh câu trả lời."
            
        # 4. Sinh câu trả lời cho nhánh Đề xuất
        context_str_prop = "\n\n---\n\n".join(contexts_proposed) if contexts_proposed else "Không tìm thấy tài liệu phù hợp."
        try:
            ans_proposed = rag_chain.invoke({"context": context_str_prop, "question": question})
        except Exception as e:
            print(f"  ⚠️ Lỗi sinh câu trả lời Proposed: {e}")
            ans_proposed = "Lỗi sinh câu trả lời."
            
        # Lưu trữ kết quả chi tiết
        rec_base = {
            "id": q_id,
            "category": category,
            "user_input": question,
            "retrieved_contexts": contexts_baseline,
            "response": ans_baseline,
            "reference": ground_truth,
            "reference_contexts": gt_contexts
        }
        rec_prop = {
            "id": q_id,
            "category": category,
            "user_input": question,
            "retrieved_contexts": contexts_proposed,
            "response": ans_proposed,
            "reference": ground_truth,
            "reference_contexts": gt_contexts
        }
        baseline_records.append(rec_base)
        proposed_records.append(rec_prop)
        
        comparison_table.append({
            "id": q_id,
            "category": category,
            "question": question,
            "ground_truth": ground_truth,
            "baseline_contexts_count": len(contexts_baseline),
            "baseline_answer": ans_baseline,
            "proposed_contexts_count": len(contexts_proposed),
            "proposed_answer": ans_proposed,
        })
        
        # Nghỉ nhẹ 2s giữa các câu hỏi để an toàn
        time.sleep(2)
        
    # Lưu kết quả thô ra JSON
    results_payload = {
        "baseline": baseline_records,
        "proposed": proposed_records,
        "comparison": comparison_table
    }
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(results_payload, f, ensure_ascii=False, indent=2)
        
    df = pd.DataFrame(comparison_table)
    df.to_csv(OUTPUT_CSV, index=False, encoding="utf-8-sig")
    print(f"\n✅ Đã hoàn thành quá trình RAG inference cho cả 2 nhánh!")
    print(f"💾 File so sánh thô lưu tại: {OUTPUT_CSV}")
    
    return baseline_records, proposed_records

if __name__ == "__main__":
    run_experiment()
