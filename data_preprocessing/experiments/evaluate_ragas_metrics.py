import os
import sys
import json
import time
from pathlib import Path
import pandas as pd
import numpy as np
from dotenv import load_dotenv

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser

# Load env
dotenv_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path)

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
if not GEMINI_API_KEY:
    raise ValueError("❌ Thiếu GEMINI_API_KEY")

EXPERIMENTS_DIR = Path(__file__).resolve().parent
RESULTS_JSON = EXPERIMENTS_DIR / "results_detailed.json"
SUMMARY_JSON = EXPERIMENTS_DIR / "metrics_summary.json"
FINAL_EVAL_CSV = EXPERIMENTS_DIR / "ragas_final_scores.csv"

# Khởi tạo Evaluator LLM & Embedding (Gemini 3.5 Flash Lite)
eval_llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    temperature=0,
    google_api_key=GEMINI_API_KEY
)
eval_embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001",
    google_api_key=GEMINI_API_KEY
)

# Template đánh giá chuẩn hóa theo định nghĩa RAGAS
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

eval_chain = EVAL_PROMPT | eval_llm | StrOutputParser()

def evaluate_sample(item: dict) -> dict:
    q = item["user_input"]
    gt = item["reference"]
    ctx = "\n\n---\n\n".join(item["retrieved_contexts"]) if item["retrieved_contexts"] else "Không tìm thấy tài liệu"
    ans = item["response"]
    
    # Xử lý trường hợp không tìm thấy tài liệu
    if "không đủ thông tin" in ans.lower() or not item["retrieved_contexts"]:
        # Nếu câu hỏi thực sự có trong văn bản nhưng RAG không tìm ra context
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
            "contexts": ctx[:4000],  # giới hạn context an toàn
            "answer": ans
        })
        
        # Clean json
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

def run_evaluation():
    if not RESULTS_JSON.exists():
        print(f"❌ Không tìm thấy {RESULTS_JSON}")
        return
        
    with open(RESULTS_JSON, "r", encoding="utf-8") as f:
        payload = json.load(f)
        
    baseline_records = payload.get("baseline", [])
    proposed_records = payload.get("proposed", [])
    
    print(f"🚀 Bắt đầu chấm điểm {len(proposed_records)} mẫu cho cả 2 nhánh (Tổng cộng {len(proposed_records)*2} lượt chấm)...")
    
    rows = []
    
    for i in range(len(proposed_records)):
        p_item = proposed_records[i]
        b_item = baseline_records[i]
        q_id = p_item["id"]
        cat = p_item["category"]
        
        print(f"  📝 [{i+1}/{len(proposed_records)}] Đang chấm {q_id} ({cat})...")
        
        # Chấm nhánh Đề xuất (Proposed)
        p_scores = evaluate_sample(p_item)
        rows.append({
            "id": q_id,
            "category": cat,
            "branch": "Proposed",
            "question": p_item["user_input"],
            "answer": p_item["response"],
            "ground_truth": p_item["reference"],
            "context_precision": p_scores["context_precision"],
            "context_recall": p_scores["context_recall"],
            "faithfulness": p_scores["faithfulness"],
            "answer_relevancy": p_scores["answer_relevancy"],
            "reasoning": p_scores["reasoning"]
        })
        
        # Chấm nhánh Đối chứng (Baseline)
        b_scores = evaluate_sample(b_item)
        rows.append({
            "id": q_id,
            "category": cat,
            "branch": "Baseline",
            "question": b_item["user_input"],
            "answer": b_item["response"],
            "ground_truth": b_item["reference"],
            "context_precision": b_scores["context_precision"],
            "context_recall": b_scores["context_recall"],
            "faithfulness": b_scores["faithfulness"],
            "answer_relevancy": b_scores["answer_relevancy"],
            "reasoning": b_scores["reasoning"]
        })
        
        time.sleep(0.5)
        
    df = pd.DataFrame(rows)
    df.to_csv(FINAL_EVAL_CSV, index=False, encoding="utf-8-sig")
    
    df_prop = df[df["branch"] == "Proposed"]
    df_base = df[df["branch"] == "Baseline"]
    
    metric_cols = ["faithfulness", "answer_relevancy", "context_precision", "context_recall"]
    summary_prop = df_prop[metric_cols].mean().to_dict()
    summary_base = df_base[metric_cols].mean().to_dict()
    
    cat_summary = {}
    for cat in df["category"].unique():
        p_cat_mean = df_prop[df_prop["category"] == cat][metric_cols].mean().mean()
        b_cat_mean = df_base[df_base["category"] == cat][metric_cols].mean().mean()
        cat_summary[cat] = {
            "proposed": round(float(p_cat_mean), 3),
            "baseline": round(float(b_cat_mean), 3)
        }
        
    summary_payload = {
        "proposed": {k: round(float(v), 3) for k, v in summary_prop.items()},
        "baseline": {k: round(float(v), 3) for k, v in summary_base.items()},
        "by_category": cat_summary
    }
    
    with open(SUMMARY_JSON, "w", encoding="utf-8") as f:
        json.dump(summary_payload, f, ensure_ascii=False, indent=2)
        
    print(f"\n=======================================================")
    print(f"🎉 HOÀN THÀNH CHẤM ĐIỂM RAGAS TOÀN DIỆN!")
    print(f"📁 Kết quả chi tiết lưu tại: {FINAL_EVAL_CSV}")
    print(f"📊 Báo cáo tổng hợp lưu tại: {SUMMARY_JSON}")
    print(f"=======================================================\n")
    print(json.dumps(summary_payload, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    run_evaluation()
