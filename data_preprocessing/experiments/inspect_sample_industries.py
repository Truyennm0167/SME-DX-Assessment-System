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
    
    if ind in ["Logistics", "Dược phẩm", "Nông nghiệp", "Bất động sản"] and "BẢNG QUAN HỆ PHỤ THUỘC" in content:
        print(f"=== NGÀNH: {ind} | ĐỐI TƯỢNG: {aud} ===")
        print(content[:500])
        print("...\n")
