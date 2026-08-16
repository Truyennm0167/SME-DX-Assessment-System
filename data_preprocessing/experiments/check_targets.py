import json
import sys
from pathlib import Path

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

testset_path = Path("data_preprocessing/experiments/golden_testset_new.json")
with open(testset_path, "r", encoding="utf-8") as f:
    data = json.load(f)

target_ids = [30, 31, 32, 43, 44, 45, 46, 47, 74, 75, 76, 81, 82]
found = [item for item in data if item.get('id') in target_ids]

print(f"🔍 Tìm thấy {len(found)}/{len(target_ids)} mẫu cần cập nhật trong {testset_path}:\n")
for item in found:
    print(f"ID: {item['id']} | Category: {item['category']}")
    print(f"Question: {item['question']}")
    print(f"Ground truth: {item['ground_truth_answer']}")
    print("-" * 50)
