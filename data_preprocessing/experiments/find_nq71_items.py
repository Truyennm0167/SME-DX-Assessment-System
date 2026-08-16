import json
import sys
from pathlib import Path

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

testset_path = Path("data_preprocessing/experiments/golden_testset_new.json")
with open(testset_path, "r", encoding="utf-8") as f:
    data = json.load(f)

nq71_items = []
for item in data:
    q = item.get("question", "")
    ans = item.get("ground_truth_answer", "")
    ctxs = " ".join(item.get("ground_truth_contexts", []))
    
    if "71/nq-cp" in q.lower() or "71/nq-cp" in ans.lower() or "71/nq-cp" in ctxs.lower():
        nq71_items.append(item)

print(f"Tổng số mẫu liên quan đến NQ 71/NQ-CP: {len(nq71_items)}\n")
for item in nq71_items:
    print(f"==================================================")
    print(f"ID: {item.get('id')} | Category: {item.get('category')}")
    print(f"Question: {item.get('question')}")
    print(f"Answer: {item.get('ground_truth_answer')}")
    print(f"Contexts: {item.get('ground_truth_contexts')}")
    print()
