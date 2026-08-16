import json
import sys

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

with open("data_preprocessing/data/processed_data/preprocessed_rag_data.json", "r", encoding="utf-8") as f:
    data = json.load(f)

# Tìm kiếm các đoạn trích tiêu biểu cho 20 câu hỏi tự nhiên
test_queries = [
    ("13/2023/NĐ-CP", "dữ liệu cá nhân cơ bản"),
    ("13/2023/NĐ-CP", "dữ liệu cá nhân nhạy cảm"),
    ("13/2023/NĐ-CP", "72 giờ"),
    ("04/2017/QH14", "hỗ trợ mặt bằng sản xuất"),
    ("04/2017/QH14", "hỗ trợ tiếp cận tín dụng"),
    ("80/2021/NĐ-CP", "hỗ trợ công nghệ"),
    ("80/2021/NĐ-CP", "tư vấn chuyển đổi số"),
    ("20/2023/QH15", "giá trị như bản gốc"),
    ("20/2023/QH15", "giá trị pháp lý của chữ ký điện tử"),
    ("08/2026/TT-BNV", "hợp đồng lao động điện tử"),
    ("12/2022/TT-BTTTT", "hệ thống thông tin cấp độ 3"),
    ("12/2022/TT-BTTTT", "hệ thống thông tin cấp độ 5"),
    ("1567/QĐ-BKHCN", "Mức 1 - Khởi động"),
    ("1567/QĐ-BKHCN", "Mức 4 - Nâng cao"),
    ("749/QĐ-TTg", "kinh tế số chiếm 20%"),
    ("146/QĐ-TTg", "phổ cập kỹ năng số"),
    ("433/QĐ-TTg", "mục tiêu đến năm 2030"),
    ("57-NQ/TW", "nguồn tài nguyên tư liệu sản xuất"),
    ("826/QĐ-TTg", "VNeID"),
    ("982/QĐ-TTg", "doanh nghiệp công nghệ số")
]

for doc_id, kw in test_queries:
    matches = [d for d in data if (not doc_id or d["doc_id"] == doc_id) and kw.lower() in d["chunk_text"].lower()]
    print(f"[{doc_id}] '{kw}': {len(matches)} chunks")
    if matches:
        m = matches[0]
        print(f"  Path: {m['hierarchy_path']}")
        print(f"  Snippet: {m['raw_article_text'][:180]}...\n")
