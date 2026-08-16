import os
import sys
import json
from pathlib import Path
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

EXPERIMENTS_DIR = Path(__file__).resolve().parent
SUMMARY_JSON = EXPERIMENTS_DIR / "metrics_summary.json"
PLOTS_DIR = EXPERIMENTS_DIR / "plots"
PLOTS_DIR.mkdir(parents=True, exist_ok=True)

plt.rcParams['font.sans-serif'] = 'DejaVu Sans'
plt.rcParams['axes.edgecolor'] = '#cccccc'
plt.rcParams['axes.linewidth'] = 0.8

def plot_radar_chart(overall_metrics: dict, output_path: Path):
    """Vẽ biểu đồ Radar so sánh 4 chỉ số RAGAS tổng thể."""
    prop_data = overall_metrics["proposed"]
    base_data = overall_metrics["baseline"]
    
    categories = ["context_precision", "context_recall", "faithfulness", "answer_relevancy"]
    cat_display = ["Context\nPrecision", "Context\nRecall", "Faithfulness", "Answer\nRelevancy"]
    N = len(categories)
    
    prop_values = [prop_data.get(k, 0.0) for k in categories]
    base_values = [base_data.get(k, 0.0) for k in categories]
    
    angles = [n / float(N) * 2 * np.pi for n in range(N)]
    angles += angles[:1]
    
    prop_values += prop_values[:1]
    base_values += base_values[:1]
    
    fig, ax = plt.subplots(figsize=(8, 8), subplot_kw=dict(polar=True))
    
    # Proposed
    ax.plot(angles, prop_values, color='#2563eb', linewidth=2.5, linestyle='solid', label='Đề xuất (Proposed XML)')
    ax.fill(angles, prop_values, color='#3b82f6', alpha=0.25)
    
    # Baseline
    ax.plot(angles, base_values, color='#dc2626', linewidth=2.5, linestyle='dashed', label='Đối chứng (Baseline)')
    ax.fill(angles, base_values, color='#ef4444', alpha=0.15)
    
    plt.xticks(angles[:-1], cat_display, size=11, weight='bold')
    ax.set_rlabel_position(30)
    plt.yticks([0.2, 0.4, 0.6, 0.8, 1.0], ["0.2", "0.4", "0.6", "0.8", "1.0"], color="grey", size=9)
    plt.ylim(0, 1.05)
    
    plt.title("So Sánh Tổng Thể 4 Chỉ Số RAGAS (120 Mẫu Benchmark)", size=14, weight='bold', pad=25)
    plt.legend(loc='upper right', bbox_to_anchor=(0.1, 0.1), fontsize=10)
    
    plt.tight_layout()
    plt.savefig(output_path, dpi=300)
    plt.close()
    print(f"📊 Đã xuất biểu đồ Radar: {output_path}")

def plot_category_breakdown(by_category: dict, output_path: Path):
    """Vẽ biểu đồ cột nhóm chi tiết cho cả 6 nhóm bài toán thử thách."""
    cat_keys = [
        "table_semantics", 
        "context_fragmentation", 
        "target_audience_sme_lse", 
        "industry_domain_specific",
        "natural_user_query",
        "token_overflow_appendix"
    ]
    cat_labels = [
        "1. Table Semantics\n(Bảng biểu ngành)",
        "2. Fragmentation\n(Phân mảnh Điều/Khoản)",
        "3. Target Audience\n(SME vs LSE)",
        "4. Industry Domain\n(Theo ngành dọc)",
        "5. Natural Queries\n(Câu hỏi tự nhiên)",
        "6. Token Overflow\n(Phụ lục dài & Mẫu)"
    ]
    
    # Tính điểm trung bình từng nhóm
    prop_means = []
    base_means = []
    
    for c in cat_keys:
        p_dict = by_category.get(c, {}).get("proposed", {})
        b_dict = by_category.get(c, {}).get("baseline", {})
        
        p_avg = np.mean(list(p_dict.values())) if isinstance(p_dict, dict) and p_dict else 0
        b_avg = np.mean(list(b_dict.values())) if isinstance(b_dict, dict) and b_dict else 0
        
        prop_means.append(round(float(p_avg), 3))
        base_means.append(round(float(b_avg), 3))
        
    x = np.arange(len(cat_keys))
    width = 0.35
    
    fig, ax = plt.subplots(figsize=(13, 6))
    rects1 = ax.bar(x - width/2, base_means, width, label='Đối chứng (Baseline)', color='#ef4444', alpha=0.85)
    rects2 = ax.bar(x + width/2, prop_means, width, label='Đề xuất (Proposed XML)', color='#2563eb', alpha=0.85)
    
    ax.set_ylabel('Điểm chất lượng trung bình (0.0 - 1.0)', fontsize=11, weight='bold')
    ax.set_title('Hiệu Quả RAG So Sánh Theo 6 Nhóm Bài Toán Thử Thách (120 Mẫu)', fontsize=13, weight='bold', pad=15)
    ax.set_xticks(x)
    ax.set_xticklabels(cat_labels, fontsize=9)
    ax.set_ylim(0, 1.18)
    ax.legend(fontsize=11)
    ax.grid(axis='y', linestyle='--', alpha=0.5)
    
    for rect in rects1:
        height = rect.get_height()
        ax.annotate(f'{height:.2f}',
                    xy=(rect.get_x() + rect.get_width() / 2, height),
                    xytext=(0, 3), textcoords="offset points",
                    ha='center', va='bottom', fontsize=10, weight='bold')
                    
    for rect in rects2:
        height = rect.get_height()
        ax.annotate(f'{height:.2f}',
                    xy=(rect.get_x() + rect.get_width() / 2, height),
                    xytext=(0, 3), textcoords="offset points",
                    ha='center', va='bottom', fontsize=10, weight='bold', color='#1d4ed8')
                    
    plt.tight_layout()
    plt.savefig(output_path, dpi=300)
    plt.close()
    print(f"📊 Đã xuất biểu đồ Bar Chart: {output_path}")

def generate_visualizations():
    if not SUMMARY_JSON.exists():
        print(f"❌ Không tìm thấy {SUMMARY_JSON}")
        return
        
    with open(SUMMARY_JSON, "r", encoding="utf-8") as f:
        metrics = json.load(f)
        
    overall = metrics.get("overall", metrics)
    by_cat = metrics.get("by_category", {})
    
    plot_radar_chart(overall, PLOTS_DIR / "radar_ragas_comparison.png")
    if by_cat:
        plot_category_breakdown(by_cat, PLOTS_DIR / "category_comparison.png")

if __name__ == "__main__":
    generate_visualizations()
