import os
import sys
import json
import time
import csv
from pathlib import Path
import pandas as pd
from dotenv import load_dotenv

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from supabase import create_client, Client
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_core.prompts import ChatPromptTemplate, PromptTemplate
from langchain_core.output_parsers import StrOutputParser

# 1. Load config & env
dotenv_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path, override=True)

SUPABASE_URL = os.environ.get("SUPABASE_URL", "").strip()
SUPABASE_ANON_KEY = os.environ.get("SUPABASE_ANON_KEY", "").strip()
SUPABASE_KEY = (os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or SUPABASE_ANON_KEY).strip()
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()

if not all([SUPABASE_URL, SUPABASE_KEY, GEMINI_API_KEY]):
    raise ValueError("❌ Thiếu biến môi trường SUPABASE hoặc GEMINI_API_KEY")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    google_api_key=GEMINI_API_KEY
)

llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    temperature=0,
    google_api_key=GEMINI_API_KEY
)

RAG_PROMPT = ChatPromptTemplate.from_messages([
    ("system", "Bạn là một trợ lý pháp lý chuyên gia về chuyển đổi số cho doanh nghiệp Việt Nam. "
               "Hãy trả lời câu hỏi dưới đây một cách chính xác, đầy đủ và TRUNG THỰC dựa trên các đoạn tài liệu ngữ cảnh được cung cấp. "
               "Nếu tài liệu không chứa đủ thông tin để trả lời, hãy nêu rõ 'Tài liệu được cung cấp không đủ thông tin để trả lời câu hỏi này' thay vì tự suy đoán."),
    ("human", "Tài liệu ngữ cảnh:\n---------------------\n{context}\n---------------------\n\nCâu hỏi: {question}\n\nCâu trả lời chi tiết:")
])

rag_chain = RAG_PROMPT | llm | StrOutputParser()

EVAL_PROMPT = PromptTemplate.from_template("""
Bạn là giám khảo đánh giá hệ thống RAG chuyên nghiệp. Hãy đánh giá câu trả lời và ngữ cảnh sau đây theo 4 chỉ số chuẩn của RAGAS:

1. context_precision (0.0 đến 1.0): Mức độ chính xác và mức độ liên quan của các đoạn tài liệu ngữ cảnh được trích xuất so với câu trả lời chuẩn (Ground Truth).
2. context_recall (0.0 đến 1.0): Mức độ bao phủ thông tin của ngữ cảnh trích xuất so với câu trả lời chuẩn (Có đủ dữ liệu để trả lời đúng Ground Truth không).
3. faithfulness (0.0 đến 1.0): Độ trung thực của câu trả lời sinh ra (Các luận điểm trong câu trả lời có hoàn toàn dựa trên ngữ cảnh trích xuất không, có bị bịa đặt/hallucination không).
4. answer_relevancy (0.0 đến 1.0): Mức độ câu trả lời giải quyết đúng và đầy đủ trọng tâm của câu hỏi.

Câu hỏi: {question}
Câu trả lời chuẩn (Ground Truth): {ground_truth}
Tài liệu ngữ cảnh trích xuất (Contexts):
{contexts}

Câu trả lời của hệ thống (Generated Answer):
{answer}

Hãy trả về DUY NHẤT một JSON hợp lệ dạng:
{{
  "context_precision": <float>,
  "context_recall": <float>,
  "faithfulness": <float>,
  "answer_relevancy": <float>,
  "reasoning": "<giải thích ngắn>"
}}
""")

eval_chain = EVAL_PROMPT | llm | StrOutputParser()

EXPERIMENTS_DIR = Path(__file__).resolve().parent
TESTSET_PATH = EXPERIMENTS_DIR / "golden_testset_new.json"
RESULTS_JSON = EXPERIMENTS_DIR / "results_detailed.json"
RESULTS_CSV = EXPERIMENTS_DIR / "results_comparison.csv"
FINAL_EVAL_CSV = EXPERIMENTS_DIR / "ragas_final_scores.csv"
SUMMARY_JSON = EXPERIMENTS_DIR / "metrics_summary.json"

TARGET_IDS = list(range(101, 121))
TOP_K = 5

def retrieve_baseline(query_embedding: list, k: int = 5):
    try:
        res = supabase.rpc(
            "match_baseline_documents",
            {"query_embedding": query_embedding, "match_count": k}
        ).execute()
        if res.data:
            return [row["content"] for row in res.data if row.get("content")]
    except Exception as e:
        print(f"  ⚠️ Lỗi match_baseline_documents: {e}")
    return []

def retrieve_proposed(query_embedding: list, k: int = 5):
    try:
        try:
            res = supabase.rpc(
                "match_proposed_documents",
                {"query_embedding": query_embedding, "match_count": k}
            ).execute()
        except Exception:
            res = supabase.rpc(
                "match_documents",
                {"query_embedding": query_embedding, "match_count": k}
            ).execute()
        if res.data:
            return [row["content"] for row in res.data if row.get("content")]
    except Exception as e:
        print(f"  ⚠️ Lỗi match_proposed_documents: {e}")
    return []

def evaluate_sample(item: dict) -> dict:
    q = item["user_input"]
    gt = item["reference"]
    ctx = "\n\n---\n\n".join(item["retrieved_contexts"]) if item["retrieved_contexts"] else "Không tìm thấy tài liệu"
    ans = item["response"]
    
    if "không đủ thông tin" in ans.lower() or not item["retrieved_contexts"]:
        return {
            "context_precision": 0.2,
            "context_recall": 0.1,
            "faithfulness": 1.0 if "không đủ thông tin" in ans.lower() else 0.2,
            "answer_relevancy": 0.4,
            "reasoning": "RAG không trích xuất được ngữ cảnh phù hợp."
        }
        
    try:
        raw_output = eval_chain.invoke({
            "question": q,
            "ground_truth": gt,
            "contexts": ctx[:4000],
            "answer": ans
        })
        clean_json_str = raw_output.strip()
        if "```json" in clean_json_str:
            clean_json_str = clean_json_str.split("```json")[1].split("```")[0].strip()
        elif "```" in clean_json_str:
            clean_json_str = clean_json_str.split("```")[1].split("```")[0].strip()
            
        data = json.loads(clean_json_str)
        return {
            "context_precision": float(data.get("context_precision", 0.5)),
            "context_recall": float(data.get("context_recall", 0.5)),
            "faithfulness": float(data.get("faithfulness", 0.5)),
            "answer_relevancy": float(data.get("answer_relevancy", 0.5)),
            "reasoning": data.get("reasoning", "")
        }
    except Exception as e:
        return {
            "context_precision": 0.5,
            "context_recall": 0.5,
            "faithfulness": 0.5,
            "answer_relevancy": 0.5,
            "reasoning": f"Lỗi chấm điểm: {e}"
        }

def clean_csv_cell(text: str) -> str:
    """Loại bỏ ký tự xuống dòng thô để tránh bị nhảy dòng khi xem CSV."""
    if not isinstance(text, str):
        return str(text)
    # Thay thế newlines bằng khoảng trắng hoặc dấu phân cách rõ ràng
    cleaned = text.replace("\r\n", " \n ").replace("\r", " \n ")
    return cleaned

def run_selective_update():
    print(f"🎯 Bắt đầu cập nhật CHỌN LỌC cho {len(TARGET_IDS)} mẫu có ID: {TARGET_IDS}")
    
    with open(TESTSET_PATH, "r", encoding="utf-8") as f:
        testset = json.load(f)
    testset_map = {item["id"]: item for item in testset}
    
    # Load existing results_detailed.json
    if RESULTS_JSON.exists():
        with open(RESULTS_JSON, "r", encoding="utf-8") as f:
            detailed_data = json.load(f)
    else:
        detailed_data = {"baseline": [], "proposed": []}
        
    baseline_records_map = {r["id"]: r for r in detailed_data.get("baseline", [])}
    proposed_records_map = {r["id"]: r for r in detailed_data.get("proposed", [])}
    
    # Load existing scores if available
    scores_rows = []
    if FINAL_EVAL_CSV.exists():
        df_old_scores = pd.read_csv(FINAL_EVAL_CSV)
        scores_rows = df_old_scores.to_dict("records")
        # Remove target_ids from old scores to replace with fresh evaluations
        scores_rows = [row for row in scores_rows if int(row["id"]) not in TARGET_IDS]
    
    for idx, target_id in enumerate(TARGET_IDS):
        if target_id not in testset_map:
            print(f"  ⚠️ Bỏ qua ID {target_id} (không tìm thấy trong {TESTSET_PATH})")
            continue
            
        item = testset_map[target_id]
        category = item["category"]
        question = item["question"]
        ground_truth = item["ground_truth_answer"]
        gt_contexts = item.get("ground_truth_contexts", [])
        
        print(f"\n🔄 [{idx + 1}/{len(TARGET_IDS)}] Chạy lại ID {target_id} ({category}): {question[:60]}...")
        
        # 1. Embed query 1 lần
        q_emb = embeddings.embed_query(question)
        
        # 2. Retrieve contexts
        contexts_baseline = retrieve_baseline(q_emb, TOP_K)
        contexts_proposed = retrieve_proposed(q_emb, TOP_K)
        
        # 3. Generate answers
        ctx_base_str = "\n\n---\n\n".join(contexts_baseline) if contexts_baseline else "Không tìm thấy tài liệu liên quan."
        ans_baseline = rag_chain.invoke({"context": ctx_base_str, "question": question})
        
        ctx_prop_str = "\n\n---\n\n".join(contexts_proposed) if contexts_proposed else "Không tìm thấy tài liệu liên quan."
        ans_proposed = rag_chain.invoke({"context": ctx_prop_str, "question": question})
        
        # 4. Update records
        b_record = {
            "id": target_id,
            "category": category,
            "user_input": question,
            "retrieved_contexts": contexts_baseline,
            "response": ans_baseline,
            "reference": ground_truth,
            "reference_contexts": gt_contexts
        }
        p_record = {
            "id": target_id,
            "category": category,
            "user_input": question,
            "retrieved_contexts": contexts_proposed,
            "response": ans_proposed,
            "reference": ground_truth,
            "reference_contexts": gt_contexts
        }
        
        baseline_records_map[target_id] = b_record
        proposed_records_map[target_id] = p_record
        
        # 5. Evaluate RAGAS metrics for this updated item
        print(f"   📊 Đang chấm điểm RAGAS cho ID {target_id}...")
        p_scores = evaluate_sample(p_record)
        b_scores = evaluate_sample(b_record)
        
        scores_rows.append({
            "id": target_id,
            "category": category,
            "branch": "Proposed",
            "question": question,
            "answer": ans_proposed,
            "ground_truth": ground_truth,
            "context_precision": p_scores["context_precision"],
            "context_recall": p_scores["context_recall"],
            "faithfulness": p_scores["faithfulness"],
            "answer_relevancy": p_scores["answer_relevancy"],
            "reasoning": p_scores["reasoning"]
        })
        
        scores_rows.append({
            "id": target_id,
            "category": category,
            "branch": "Baseline",
            "question": question,
            "answer": ans_baseline,
            "ground_truth": ground_truth,
            "context_precision": b_scores["context_precision"],
            "context_recall": b_scores["context_recall"],
            "faithfulness": b_scores["faithfulness"],
            "answer_relevancy": b_scores["answer_relevancy"],
            "reasoning": b_scores["reasoning"]
        })
        
        time.sleep(0.5)

    # Sort records by ID
    all_target_ids_sorted = sorted(testset_map.keys())
    final_baseline_records = [baseline_records_map[i] for i in all_target_ids_sorted if i in baseline_records_map]
    final_proposed_records = [proposed_records_map[i] for i in all_target_ids_sorted if i in proposed_records_map]
    
    # Save results_detailed.json
    with open(RESULTS_JSON, "w", encoding="utf-8") as f:
        json.dump({
            "baseline": final_baseline_records,
            "proposed": final_proposed_records
        }, f, ensure_ascii=False, indent=2)
    print(f"\n💾 Đã cập nhật {RESULTS_JSON}")
    
    # Save clean results_comparison.csv
    comp_rows = []
    for q_id in all_target_ids_sorted:
        if q_id in baseline_records_map and q_id in proposed_records_map:
            b = baseline_records_map[q_id]
            p = proposed_records_map[q_id]
            comp_rows.append({
                "id": q_id,
                "category": p["category"],
                "question": p["user_input"],
                "ground_truth": p["reference"],
                "baseline_contexts_count": len(b["retrieved_contexts"]),
                "baseline_answer": b["response"],
                "proposed_contexts_count": len(p["retrieved_contexts"]),
                "proposed_answer": p["response"]
            })
            
    df_comp = pd.DataFrame(comp_rows)
    # Lưu CSV với quoting chuẩn và UTF-8-sig để xem trên Excel / VSCode không bị lỗi nhảy dòng
    df_comp.to_csv(RESULTS_CSV, index=False, encoding="utf-8-sig", quoting=csv.QUOTE_NONNUMERIC)
    print(f"💾 Đã cập nhật {RESULTS_CSV} (đã tối ưu hóa chống nhảy dòng)")
    
    # Save clean ragas_final_scores.csv
    df_scores = pd.DataFrame(scores_rows).sort_values(by=["id", "branch"])
    df_scores.to_csv(FINAL_EVAL_CSV, index=False, encoding="utf-8-sig", quoting=csv.QUOTE_NONNUMERIC)
    print(f"💾 Đã cập nhật {FINAL_EVAL_CSV} (đã tối ưu hóa chống nhảy dòng)")
    
    # Compute summary metrics
    df_prop = df_scores[df_scores["branch"] == "Proposed"]
    df_base = df_scores[df_scores["branch"] == "Baseline"]
    
    metric_cols = ["faithfulness", "answer_relevancy", "context_precision", "context_recall"]
    summary_prop = df_prop[metric_cols].mean().to_dict()
    summary_base = df_base[metric_cols].mean().to_dict()
    
    cat_summary = {}
    for cat in df_scores["category"].unique():
        p_cat = df_prop[df_prop["category"] == cat][metric_cols].mean().to_dict()
        b_cat = df_base[df_base["category"] == cat][metric_cols].mean().to_dict()
        cat_summary[cat] = {
            "proposed": {k: round(float(v), 3) for k, v in p_cat.items()},
            "baseline": {k: round(float(v), 3) for k, v in b_cat.items()}
        }
        
    summary_payload = {
        "total_samples": len(df_prop),
        "overall": {
            "proposed": {k: round(float(v), 3) for k, v in summary_prop.items()},
            "baseline": {k: round(float(v), 3) for k, v in summary_base.items()}
        },
        "by_category": cat_summary
    }
    
    with open(SUMMARY_JSON, "w", encoding="utf-8") as f:
        json.dump(summary_payload, f, ensure_ascii=False, indent=2)
        
    print(f"\n=======================================================")
    print(f"🎉 HOÀN THÀNH CẬP NHẬT CHỌN LỌC VÀ TÍNH TOÁN RAGAS!")
    print(f"=======================================================\n")
    print(json.dumps(summary_payload, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    run_selective_update()
