import os
import sys
import json
import re
from pathlib import Path
import pandas as pd
import numpy as np

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

EXPERIMENTS_DIR = Path(__file__).resolve().parent
RESULTS_JSON = EXPERIMENTS_DIR / "results_detailed.json"
ADVANCED_SUMMARY_JSON = EXPERIMENTS_DIR / "advanced_metrics_summary.json"
ADVANCED_CSV = EXPERIMENTS_DIR / "advanced_metrics_comparison.csv"

# Danh mục 16 văn bản quy phạm pháp luật
KNOWN_DOCS = [
    {"id": "01/2026/UBTVQH16", "name": "Pháp lệnh Hợp nhất văn bản quy phạm pháp luật", "aliases": ["01/2026", "pháp lệnh 01", "hợp nhất văn bản"]},
    {"id": "04/2017/QH14", "name": "Luật Hỗ trợ doanh nghiệp nhỏ và vừa", "aliases": ["04/2017", "luật 04", "hỗ trợ doanh nghiệp nhỏ và vừa"]},
    {"id": "08/2026/TT-BNV", "name": "Thông tư hợp đồng lao động điện tử", "aliases": ["08/2026", "thông tư 08", "hợp đồng lao động điện tử"]},
    {"id": "12/2022/TT-BTTTT", "name": "Thông tư bảo đảm an toàn hệ thống thông tin theo cấp độ", "aliases": ["12/2022", "thông tư 12", "an toàn hệ thống thông tin"]},
    {"id": "13/2023/NĐ-CP", "name": "Nghị định Bảo vệ dữ liệu cá nhân", "aliases": ["13/2023", "nghị định 13", "bảo vệ dữ liệu cá nhân"]},
    {"id": "146/QĐ-TTg", "name": "Quyết định nâng cao nhận thức, phổ cập kỹ năng số", "aliases": ["146/qđ-ttg", "quyết định 146", "kỹ năng số"]},
    {"id": "148/2025/QH15", "name": "Luật Chuyển đổi số", "aliases": ["148/2025", "luật 148", "luật chuyển đổi số"]},
    {"id": "1567/QĐ-BKHCN", "name": "Bộ tiêu chí đánh giá mức độ chuyển đổi số doanh nghiệp", "aliases": ["1567/qđ-bkhcn", "quyết định 1567", "bộ tiêu chí đánh giá"]},
    {"id": "20/2023/QH15", "name": "Luật Giao dịch điện tử", "aliases": ["20/2023", "luật 20", "giao dịch điện tử"]},
    {"id": "433/QĐ-TTg", "name": "Đề án Chuyển đổi số các doanh nghiệp nhỏ và vừa giai đoạn 2026-2030", "aliases": ["433/qđ-ttg", "quyết định 433"]},
    {"id": "57-NQ/TW", "name": "Nghị quyết Bộ Chính trị về đột phá KHCN và CĐS quốc gia", "aliases": ["57-nq/tw", "nghị quyết 57"]},
    {"id": "71/NQ-CP", "name": "Nghị quyết Chương trình hành động thực hiện NQ 57", "aliases": ["71/nq-cp", "nghị quyết 71"]},
    {"id": "749/QĐ-TTg", "name": "Chương trình Chuyển đổi số quốc gia đến năm 2025, định hướng 2030", "aliases": ["749/qđ-ttg", "quyết định 749"]},
    {"id": "80/2021/NĐ-CP", "name": "Nghị định hướng dẫn Luật Hỗ trợ doanh nghiệp nhỏ và vừa", "aliases": ["80/2021", "nghị định 80"]},
    {"id": "826/QĐ-TTg", "name": "Chương trình Đề án phát triển ứng dụng dữ liệu dân cư (Đề án 06)", "aliases": ["826/qđ-ttg", "quyết định 826", "đề án 06"]},
    {"id": "982/QĐ-TTg", "name": "Đề án hỗ trợ doanh nghiệp công nghệ số vươn ra toàn cầu", "aliases": ["982/qđ-ttg", "quyết định 982"]}
]

def detect_docs_in_text(text: str) -> list:
    """Nhận diện các văn bản pháp lý xuất hiện trong một đoạn text."""
    if not text:
        return []
    clean_text = text.lower()
    found = []
    for doc in KNOWN_DOCS:
        # Kiểm tra theo số hiệu chính xác
        if doc["id"].lower() in clean_text:
            found.append(doc["id"])
            continue
        # Hoặc kiểm tra theo alias đặc trưng
        for alias in doc["aliases"]:
            if alias in clean_text:
                found.append(doc["id"])
                break
    return list(set(found))

def run_advanced_evaluation():
    if not RESULTS_JSON.exists():
        print(f"❌ Không tìm thấy {RESULTS_JSON}")
        return
        
    with open(RESULTS_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    baseline_records = data.get("baseline", [])
    proposed_records = data.get("proposed", [])
    total = len(proposed_records)
    
    print(f"🚀 Bắt đầu đo lường độc lập trực tiếp trên {total} mẫu suy luận thực tế...")
    
    # 1. Đo lường sự hiện diện của Metadata trong Ngữ cảnh được truy xuất (Retrieved Contexts)
    base_ctx_with_metadata = 0
    prop_ctx_with_metadata = 0
    
    # 2. Đo lường khả năng dẫn nguồn pháp lý trong Câu trả lời (Answer Provenance)
    base_ans_with_legal_cite = 0
    prop_ans_with_legal_cite = 0
    
    # Đo lường riêng cho nhóm câu hỏi "Context Fragmentation" (Câu hỏi KHÔNG tự nêu tên luật)
    fragmented_q_count = 0
    base_frag_resolved = 0
    prop_frag_resolved = 0
    
    # 3. Đo lường Câu trả lời Vô danh ("Dựa trên tài liệu được cung cấp...")
    base_anon_ans_count = 0
    prop_anon_ans_count = 0
    
    # 4. Đo lường Trích xuất Bảng biểu (Table Semantics)
    table_count = 0
    base_table_exact = 0
    prop_table_exact = 0
    
    # 5. Đo lường Từ chối sai lệch (False Refusals)
    base_refusals = 0
    prop_refusals = 0
    
    # 6. Đo lường Độ dài Ngữ cảnh (Ký tự và từ)
    base_lengths = []
    prop_lengths = []
    
    detailed_rows = []
    
    for i in range(total):
        b = baseline_records[i]
        p = proposed_records[i]
        
        q_id = p["id"]
        cat = p["category"]
        q = p["user_input"]
        gt = p["reference"]
        
        b_ctx_str = "\n\n".join(b["retrieved_contexts"])
        p_ctx_str = "\n\n".join(p["retrieved_contexts"])
        
        b_ans = b["response"]
        p_ans = p["response"]
        
        # 1. Phát hiện luật trong Context
        b_ctx_docs = detect_docs_in_text(b_ctx_str)
        p_ctx_docs = detect_docs_in_text(p_ctx_str)
        
        if len(b_ctx_docs) > 0 or "văn bản" in b_ctx_str.lower() and "điều" in b_ctx_str.lower():
            # Kiểm tra xem có Header cấu trúc không
            if "SỐ HIỆU:" in b_ctx_str or "ĐƯỜNG DẪN PHÂN CẤP:" in b_ctx_str:
                base_ctx_with_metadata += 1
        
        if "SỐ HIỆU:" in p_ctx_str or "ĐƯỜNG DẪN PHÂN CẤP:" in p_ctx_str or len(p_ctx_docs) > 0:
            prop_ctx_with_metadata += 1
            
        # 2. Phát hiện luật trong Câu trả lời
        b_ans_docs = detect_docs_in_text(b_ans)
        p_ans_docs = detect_docs_in_text(p_ans)
        
        b_has_cite = len(b_ans_docs) > 0
        p_has_cite = len(p_ans_docs) > 0
        
        if b_has_cite: base_ans_with_legal_cite += 1
        if p_has_cite: prop_ans_with_legal_cite += 1
        
        # Kiểm tra xem câu hỏi có tự tiết lộ số hiệu luật không
        q_docs = detect_docs_in_text(q)
        is_fragmented_question = (len(q_docs) == 0) # Câu hỏi không có tên luật
        
        if is_fragmented_question:
            fragmented_q_count += 1
            if b_has_cite: base_frag_resolved += 1
            if p_has_cite: prop_frag_resolved += 1
            
        # 3. Câu trả lời vô danh
        b_is_anon = (b_ans.strip().startswith("Dựa trên tài liệu") or 
                     b_ans.strip().startswith("Dựa vào tài liệu") or 
                     "tài liệu được cung cấp" in b_ans.lower() or 
                     "theo tài liệu" in b_ans.lower()) and not b_has_cite
                     
        p_is_anon = (p_ans.strip().startswith("Dựa trên tài liệu") or 
                     p_ans.strip().startswith("Dựa vào tài liệu") or 
                     "tài liệu được cung cấp" in p_ans.lower() or 
                     "theo tài liệu" in p_ans.lower()) and not p_has_cite
                     
        if b_is_anon: base_anon_ans_count += 1
        if p_is_anon: prop_anon_ans_count += 1
        
        # 4. Trích xuất Bảng biểu
        b_tab_ok = False
        p_tab_ok = False
        if cat == "table_semantics":
            table_count += 1
            dep_matches = re.findall(r"['\"](.*?)['\"]", gt)
            target_solution = dep_matches[0].lower() if dep_matches else gt.lower()[:30]
            
            if target_solution in b_ans.lower():
                base_table_exact += 1
                b_tab_ok = True
                
            if target_solution in p_ans.lower():
                prop_table_exact += 1
                p_tab_ok = True
                
        # 5. Từ chối trả lời sai lệch
        b_refused = ("không đủ thông tin" in b_ans.lower() or 
                     "không chứa thông tin" in b_ans.lower() or 
                     "không tìm thấy" in b_ans.lower())
        p_refused = ("không đủ thông tin" in p_ans.lower() or 
                     "không chứa thông tin" in p_ans.lower() or 
                     "không tìm thấy" in p_ans.lower())
                     
        if b_refused: base_refusals += 1
        if p_refused: prop_refusals += 1
        
        base_lengths.append(len(b_ctx_str))
        prop_lengths.append(len(p_ctx_str))
        
        detailed_rows.append({
            "id": q_id,
            "category": cat,
            "question": q,
            "is_fragmented_question": is_fragmented_question,
            "baseline_context_has_header": (len(b_ctx_docs) > 0 and "SỐ HIỆU:" in b_ctx_str),
            "proposed_context_has_header": ("SỐ HIỆU:" in p_ctx_str),
            "baseline_ans_cited_doc": b_ans_docs,
            "proposed_ans_cited_doc": p_ans_docs,
            "baseline_is_anonymous": b_is_anon,
            "proposed_is_anonymous": p_is_anon,
            "baseline_table_correct": b_tab_ok if cat == "table_semantics" else "N/A",
            "proposed_table_correct": p_tab_ok if cat == "table_semantics" else "N/A",
            "baseline_refused": b_refused,
            "proposed_refused": p_refused
        })
        
    summary = {
        "dataset_statistics": {
            "total_questions": total,
            "pure_fragmented_questions_count": fragmented_q_count,
            "table_semantics_questions_count": table_count
        },
        "retrieved_context_metadata_rate_pct": {
            "proposed": round(prop_ctx_with_metadata / total * 100, 1),
            "baseline": round(base_ctx_with_metadata / total * 100, 1),
            "diff_pct": round((prop_ctx_with_metadata - base_ctx_with_metadata) / total * 100, 1)
        },
        "overall_legal_citation_in_answer_pct": {
            "proposed": round(prop_ans_with_legal_cite / total * 100, 1),
            "baseline": round(base_ans_with_legal_cite / total * 100, 1),
            "diff_pct": round((prop_ans_with_legal_cite - base_ans_with_legal_cite) / total * 100, 1)
        },
        "fragmented_question_citation_rate_pct": {
            "proposed": round(prop_frag_resolved / max(fragmented_q_count, 1) * 100, 1),
            "baseline": round(base_frag_resolved / max(fragmented_q_count, 1) * 100, 1),
            "diff_pct": round((prop_frag_resolved - base_frag_resolved) / max(fragmented_q_count, 1) * 100, 1)
        },
        "anonymous_answers_rate_pct": {
            "proposed": round(prop_anon_ans_count / total * 100, 1),
            "baseline": round(base_anon_ans_count / total * 100, 1),
            "diff_pct": round((base_anon_ans_count - prop_anon_ans_count) / total * 100, 1)
        },
        "table_dependency_exact_accuracy_pct": {
            "proposed": round(prop_table_exact / max(table_count, 1) * 100, 1),
            "baseline": round(base_table_exact / max(table_count, 1) * 100, 1),
            "diff_pct": round((prop_table_exact - base_table_exact) / max(table_count, 1) * 100, 1)
        },
        "false_refusal_rate_pct": {
            "proposed": round(prop_refusals / total * 100, 1),
            "baseline": round(base_refusals / total * 100, 1)
        }
    }
    
    with open(ADVANCED_SUMMARY_JSON, "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
        
    df = pd.DataFrame(detailed_rows)
    df.to_csv(ADVANCED_CSV, index=False, encoding="utf-8-sig")
    
    print("\n=======================================================")
    print("📊 KẾT QUẢ ĐO LƯỜNG ĐỊNH LƯỢNG CHUẨN XÁC TRÊN NGỮ CẢNH VÀ CÂU TRẢ LỜI")
    print("=======================================================")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"\n💾 Đã lưu chi tiết tại: {ADVANCED_CSV}")
    print(f"💾 Đã lưu tổng hợp tại: {ADVANCED_SUMMARY_JSON}")

if __name__ == "__main__":
    run_advanced_evaluation()
