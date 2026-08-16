import json
import sys
import re
from pathlib import Path

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

with open("data_preprocessing/experiments/results_detailed.json", "r", encoding="utf-8") as f:
    data = json.load(f)

baseline = data["baseline"]
proposed = data["proposed"]

print(f"Tổng số mẫu: {len(baseline)}")

# Danh sách số hiệu 16 văn bản
KNOWN_DOC_IDS = [
    "01/2026/UBTVQH16", "04/2017/QH14", "08/2026/TT-BNV", "12/2022/TT-BTTTT",
    "13/2023/NĐ-CP", "146/QĐ-TTg", "148/2025/QH15", "1567/QĐ-BKHCN",
    "20/2023/QH15", "433/QĐ-TTg", "57-NQ/TW", "71/NQ-CP",
    "749/QĐ-TTg", "80/2021/NĐ-CP", "826/QĐ-TTg", "982/QĐ-TTg"
]

def find_docs_in_text(text: str) -> list:
    found = []
    for doc in KNOWN_DOC_IDS:
        # chuẩn hóa so sánh
        clean_doc = doc.lower().replace(" ", "")
        clean_text = text.lower().replace(" ", "")
        if clean_doc in clean_text:
            found.append(doc)
    return found

print("\n--- PHÂN TÍCH 10 MẪU ĐẦU TIÊN (Nhóm Context Fragmentation) ---")
for i in range(10):
    b = baseline[i]
    p = proposed[i]
    q = p["user_input"]
    
    q_docs = find_docs_in_text(q)
    b_ctx_docs = find_docs_in_text("\n".join(b["retrieved_contexts"]))
    p_ctx_docs = find_docs_in_text("\n".join(p["retrieved_contexts"]))
    
    b_ans_docs = find_docs_in_text(b["response"])
    p_ans_docs = find_docs_in_text(p["response"])
    
    print(f"\n[ID {p['id']}] Category: {p['category']}")
    print(f"Câu hỏi: {q[:70]}...")
    print(f"  - Luật có sẵn trong Câu hỏi?: {q_docs if q_docs else 'KHÔNG CÓ (Thử thách phân mảnh)'}")
    print(f"  - Luật có trong Baseline Context?: {b_ctx_docs}")
    print(f"  - Luật có trong Proposed Context?: {p_ctx_docs}")
    print(f"  - Luật có trong Baseline Answer?:  {b_ans_docs}")
    print(f"  - Luật có trong Proposed Answer?:  {p_ans_docs}")
    print(f"  - Baseline Answer bắt đầu bằng: {b['response'][:60]}...")
    print(f"  - Proposed Answer bắt đầu bằng: {p['response'][:60]}...")
