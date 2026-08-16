import os
import sys
import json
import time
import csv
from pathlib import Path
import pandas as pd
import numpy as np
from dotenv import load_dotenv

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser

# 1. Load config & env
dotenv_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path, override=True)

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
if not GEMINI_API_KEY:
    raise ValueError("❌ Thiếu GEMINI_API_KEY")

llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    temperature=0,
    google_api_key=GEMINI_API_KEY
)

EVAL_PROMPT = PromptTemplate.from_template("""
Bạn là chuyên gia giám khảo đánh giá hệ thống RAG độc lập và khách quan. Hãy đánh giá câu trả lời và toàn bộ ngữ cảnh trích xuất dưới đây theo 4 chỉ số chuẩn của RAGAS:

1. context_precision (0.0 đến 1.0): Đo lường mức độ chính xác và mức độ liên quan của các đoạn tài liệu ngữ cảnh trích xuất so với câu trả lời chuẩn (Ground Truth).
2. context_recall (0.0 đến 1.0): Đo lường mức độ bao phủ thông tin của ngữ cảnh trích xuất so với câu trả lời chuẩn (Toàn bộ ngữ cảnh có đủ dữ kiện để trả lời hoàn chỉnh Ground Truth không).
3. faithfulness (0.0 đến 1.0): Đo lường độ trung thực của câu trả lời sinh ra so với toàn bộ ngữ cảnh trích xuất (Mọi dữ kiện, con số, tên văn bản trong câu trả lời có được hỗ trợ bởi các đoạn ngữ cảnh trích xuất không, có bị bịa đặt/hallucination không).
4. answer_relevancy (0.0 đến 1.0): Mức độ câu trả lời giải quyết trực tiếp, chính xác và đầy đủ trọng tâm của câu hỏi.

Câu hỏi (Question): 
{question}

Câu trả lời chuẩn (Ground Truth): 
{ground_truth}

Toàn bộ tài liệu ngữ cảnh trích xuất (Full Contexts):
--------------------------------------------------
{contexts}
--------------------------------------------------

Câu trả lời của hệ thống RAG (Generated Answer):
--------------------------------------------------
{answer}
--------------------------------------------------

Hãy đọc kỹ toàn bộ ngữ cảnh và câu trả lời, sau đó trả về DUY NHẤT một JSON hợp lệ có định dạng sau:
{{
  "context_precision": <float>,
  "context_recall": <float>,
  "faithfulness": <float>,
  "answer_relevancy": <float>,
  "reasoning": "<giải thích ngắn gọn lý do chấm điểm>"
}}
""")

eval_chain = EVAL_PROMPT | llm | StrOutputParser()

EXPERIMENTS_DIR = Path(__file__).resolve().parent
RESULTS_JSON = EXPERIMENTS_DIR / "results_detailed.json"
FINAL_EVAL_CSV = EXPERIMENTS_DIR / "ragas_final_scores.csv"
SUMMARY_JSON = EXPERIMENTS_DIR / "metrics_summary.json"

def evaluate_sample(item: dict) -> dict:
    q = item["user_input"]
    gt = item["reference"]
    contexts = item.get("retrieved_contexts", [])
    ctx = "\n\n====================\n\n".join(contexts) if contexts else "Không tìm thấy tài liệu"
    ans = item.get("response", "")
    
    # Nếu hệ thống từ chối trả lời do không trích xuất được tài liệu
    if "không đủ thông tin" in ans.lower() or "không chứa thông tin" in ans.lower() or not contexts:
        return {
            "context_precision": 0.0,
            "context_recall": 0.0,
            "faithfulness": 0.0,
            "answer_relevancy": 0.0,
            "reasoning": "Hệ thống RAG không trích xuất được ngữ cảnh phù hợp và từ chối trả lời câu hỏi."
        }
        
    try:
        # Truyền TOÀN BỘ ngữ cảnh (không cắt ngắn 4000 ký tự)
        raw_output = eval_chain.invoke({
            "question": q,
            "ground_truth": gt,
            "contexts": ctx[:35000], # Đủ chứa toàn bộ 5 chunks đầy đủ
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
        print(f"    ⚠️ Lỗi chấm điểm: {e}")
        return {
            "context_precision": 0.5,
            "context_recall": 0.5,
            "faithfulness": 0.5,
            "answer_relevancy": 0.5,
            "reasoning": f"Lỗi chấm điểm: {e}"
        }

def run_re_evaluation():
    if not RESULTS_JSON.exists():
        print(f"❌ Không tìm thấy {RESULTS_JSON}")
        return
        
    with open(RESULTS_JSON, "r", encoding="utf-8") as f:
        detailed_data = json.load(f)
        
    baseline_records = detailed_data.get("baseline", [])
    proposed_records = detailed_data.get("proposed", [])
    total = len(proposed_records)
    
    print(f"🚀 Bắt đầu chấm điểm lại RAGAS với FULL CONTEXT cho toàn bộ {total} câu hỏi (240 lượt đánh giá)...")
    
    scores_rows = []
    
    for i in range(total):
        p_item = proposed_records[i]
        b_item = baseline_records[i]
        
        q_id = p_item["id"]
        cat = p_item["category"]
        q = p_item["user_input"]
        gt = p_item["reference"]
        
        print(f"\n[{i + 1}/{total}] Đang đánh giá ID {q_id} ({cat}): {q[:50]}...")
        
        # 1. Chấm điểm Proposed với Full Context
        p_scores = evaluate_sample(p_item)
        scores_rows.append({
            "id": q_id,
            "category": cat,
            "branch": "Proposed",
            "question": q,
            "answer": p_item["response"],
            "ground_truth": gt,
            "context_precision": p_scores["context_precision"],
            "context_recall": p_scores["context_recall"],
            "faithfulness": p_scores["faithfulness"],
            "answer_relevancy": p_scores["answer_relevancy"],
            "reasoning": p_scores["reasoning"]
        })
        print(f"   ✅ Proposed: P={p_scores['context_precision']} | R={p_scores['context_recall']} | F={p_scores['faithfulness']} | A={p_scores['answer_relevancy']}")
        
        time.sleep(0.3)
        
        # 2. Chấm điểm Baseline với Full Context
        b_scores = evaluate_sample(b_item)
        scores_rows.append({
            "id": q_id,
            "category": cat,
            "branch": "Baseline",
            "question": q,
            "answer": b_item["response"],
            "ground_truth": gt,
            "context_precision": b_scores["context_precision"],
            "context_recall": b_scores["context_recall"],
            "faithfulness": b_scores["faithfulness"],
            "answer_relevancy": b_scores["answer_relevancy"],
            "reasoning": b_scores["reasoning"]
        })
        print(f"   ✅ Baseline: P={b_scores['context_precision']} | R={b_scores['context_recall']} | F={b_scores['faithfulness']} | A={b_scores['answer_relevancy']}")
        
        time.sleep(0.3)
        
    # Lưu CSV điểm số chuẩn hóa
    df_scores = pd.DataFrame(scores_rows).sort_values(by=["id", "branch"])
    df_scores.to_csv(FINAL_EVAL_CSV, index=False, encoding="utf-8-sig", quoting=csv.QUOTE_NONNUMERIC)
    print(f"\n💾 Đã lưu kết quả chi tiết tại: {FINAL_EVAL_CSV}")
    
    # Tính toán tổng hợp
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
        
    print("\n=======================================================")
    print("🎉 HOÀN THÀNH TÍNH TOÁN RAGAS MỚI VỚI FULL CONTEXT!")
    print("=======================================================")
    print(json.dumps(summary_payload, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    run_re_evaluation()
