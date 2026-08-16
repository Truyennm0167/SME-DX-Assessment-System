import json
import sys

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

with open("data_preprocessing/data/processed_data/preprocessed_rag_data.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for doc in data:
    ind = doc.get("industry_domain", "")
    aud = doc.get("target_audience", "")
    content = doc.get("chunk_text", "")
    
    if ind == "Logistics" and "BẢNG QUAN HỆ PHỤ THUỘC" in content:
        print(f"=== LOGISTICS ===")
        print(content)
        print("=" * 60)
        break

for doc in data:
    ind = doc.get("industry_domain", "")
    content = doc.get("chunk_text", "")
    if ind == "Dược phẩm" and "BẢNG QUAN HỆ PHỤ THUỘC" in content:
        print(f"=== DƯỢC PHẨM ===")
        print(content)
        print("=" * 60)
        break

for doc in data:
    ind = doc.get("industry_domain", "")
    content = doc.get("chunk_text", "")
    if ind == "Nông nghiệp" and "BẢNG QUAN HỆ PHỤ THUỘC" in content:
        print(f"=== NÔNG NGHIỆP ===")
        print(content)
        print("=" * 60)
        break
