import json
import sys
from pathlib import Path

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

testset_path = Path("data_preprocessing/experiments/golden_testset_new.json")
with open(testset_path, "r", encoding="utf-8") as f:
    data = json.load(f)

retail_items = []
for item in data:
    q = item.get("question", "")
    ans = item.get("ground_truth_answer", "")
    ctxs = " ".join(item.get("ground_truth_contexts", []))
    
    if "bán lẻ" in q.lower() or "bán lẻ" in ans.lower() or "bán lẻ" in ctxs.lower():
        retail_items.append(item)

print(f"Tổng số mẫu liên quan đến 'Bán lẻ': {len(retail_items)}\n")
for item in retail_items:
    print(f"==================================================")
    print(f"ID: {item.get('id')} | Category: {item.get('category')}")
    print(f"Question: {item.get('question')}")
    print(f"Ground truth answer: {item.get('ground_truth_answer')}")
    print(f"Contexts:")
    for c in item.get("ground_truth_contexts", []):
        print(f"  {c}")
    print()
