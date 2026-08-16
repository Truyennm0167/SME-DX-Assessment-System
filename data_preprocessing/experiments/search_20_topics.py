import json
import sys

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

with open("data_preprocessing/data/processed_data/preprocessed_rag_data.json", "r", encoding="utf-8") as f:
    data = json.load(f)

topics = [
    ("13/2023/NĐ-CP", "Dữ liệu cá nhân nhạy cảm"),
    ("13/2023/NĐ-CP", "Bộ Công an"),
    ("04/2017/QH14", "Hỗ trợ doanh nghiệp khởi nghiệp sáng tạo"),
    ("04/2017/QH14", "chuyển đổi từ hộ kinh doanh"),
    ("80/2021/NĐ-CP", "thuê, mua giải pháp chuyển đổi số"),
    ("20/2023/QH15", "giá trị như bản gốc"),
    ("20/2023/QH15", "Chữ ký điện tử chuyên dùng"),
    ("08/2026/TT-BNV", "mã ID"),
    ("12/2022/TT-BTTTT", "Cấp độ 5"),
    ("12/2022/TT-BTTTT", "thẩm định hồ sơ"),
    ("1567/QĐ-BKHCN", "Mức 3 - Hình thành"),
    ("1567/QĐ-BKHCN", "Trụ cột Văn hóa"),
    ("749/QĐ-TTg", "chiếm 20% GDP"),
    ("749/QĐ-TTg", "Ngày Chuyển đổi số quốc gia"),
    ("146/QĐ-TTg", "Tổ công nghệ số cộng đồng"),
    ("982/QĐ-TTg", "vươn ra toàn cầu"),
    ("826/QĐ-TTg", "Đề án 06"),
    ("01/2026/UBTVQH16", "sử dụng chính thức"),
    ("71/NQ-CP", "5G"),
    ("57-NQ/TW", "nền tảng số dùng chung")
]

for doc_id, kw in topics:
    matches = [d for d in data if (not doc_id or d["doc_id"] == doc_id) and kw.lower() in d["chunk_text"].lower()]
    print(f"[{doc_id}] Tìm '{kw}': {len(matches)} chunks")
    if matches:
        print(f"  Path: {matches[0]['hierarchy_path']}")
        print(f"  Snippet: {matches[0]['raw_article_text'][:200]}...\n")
