import pandas as pd
import sys

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

df = pd.read_csv("data_preprocessing/experiments/ragas_final_scores.csv")

prop_low = df[(df["branch"] == "Proposed") & (df["faithfulness"] < 0.8)][["id", "question", "faithfulness", "context_recall", "reasoning"]]
print(f"Số lượng câu Proposed bị điểm Faithfulness < 0.8: {len(prop_low)}")
for idx, row in prop_low.head(10).iterrows():
    print(f"\n[ID {row['id']}] F={row['faithfulness']} | R={row['context_recall']}")
    print(f"Câu hỏi: {row['question'][:80]}...")
    print(f"Lý do của Evaluator: {row['reasoning']}")

print("\n" + "="*70)
base_refused = df[(df["branch"] == "Baseline") & (df["answer"].str.contains("không đủ thông tin", case=False))][["id", "question", "faithfulness", "context_recall", "reasoning"]]
print(f"Số lượng câu Baseline từ chối trả lời: {len(base_refused)}")
for idx, row in base_refused.head(5).iterrows():
    print(f"\n[ID {row['id']}] F={row['faithfulness']} | R={row['context_recall']}")
    print(f"Câu hỏi: {row['question'][:80]}...")
    print(f"Baseline Answer: {row['reasoning']}")
