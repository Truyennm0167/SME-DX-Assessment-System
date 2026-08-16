import sys
if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
import json
from pathlib import Path

testset_path = Path("data_preprocessing/experiments/golden_testset_new.json")

with open(testset_path, "r", encoding="utf-8") as f:
    data = json.load(f)

# Lọc bỏ nếu đã có id 91-100 trước đó
data = [item for item in data if item.get("id") < 91]

new_items = [
  {
    "id": 91,
    "category": "target_audience_sme_lse",
    "question": "Theo Phụ lục 2 của Quyết định 1567/QĐ-BKHCN, Bộ chỉ số đánh giá mức độ chuyển đổi số này áp dụng cho đối tượng doanh nghiệp nào và đối tượng nào được khuyến khích sử dụng?",
    "ground_truth_answer": "Bộ chỉ số trong Phụ lục 2 áp dụng cho các doanh nghiệp lớn; đồng thời khuyến khích các doanh nghiệp quy mô vừa muốn hướng đến các hoạt động chuyển đổi một cách toàn diện, chuyên nghiệp có thể sử dụng.",
    "ground_truth_contexts": [
      "[Quyết định số: 1567/QĐ-BKHCN] Phụ lục 2 > A. GIỚI THIỆU CHUNG > 2. Đối tượng áp dụng: Đối tượng áp dụng cho các doanh nghiệp lớn. Khuyến khích các doanh nghiệp quy mô vừa muốn hướng đến các hoạt động chuyển đổi một cách toàn diện, chuyên nghiệp có thể sử dụng Bộ chỉ số đánh giá mức độ chuyển đổi số doanh nghiệp lớn."
    ]
  },
  {
    "id": 92,
    "category": "target_audience_sme_lse",
    "question": "Trong Bộ chỉ số chuyển đổi số dành riêng cho doanh nghiệp lớn (Phụ lục 2 QĐ 1567/QĐ-BKHCN), Trụ cột 'Khách hàng' đánh giá khía cạnh nào trong hoạt động của doanh nghiệp?",
    "ground_truth_answer": "Trụ cột Khách hàng đánh giá mức độ trưởng thành về quản trị trải nghiệm khách hàng làm căn cứ xây dựng, xác định chiến lược, tầm nhìn về trải nghiệm cũng như các hành động nhằm nâng cao sự hài lòng của khách hàng.",
    "ground_truth_contexts": [
      "[Quyết định số: 1567/QĐ-BKHCN] Phụ lục 2 > B. CHI TIẾT BỘ CHỈ SỐ ĐÁNH GIÁ CHO DOANH NGHIỆP LỚN > 1. Trụ cột Khách hàng: Trụ cột Khách hàng đánh giá mức độ trưởng thành về quản trị trải nghiệm khách hàng làm căn cứ xây dựng, xác định chiến lược, tầm nhìn về trải nghiệm cũng như các hành động nhằm nâng cao sự hài lòng của khách hàng."
    ]
  },
  {
    "id": 93,
    "category": "target_audience_sme_lse",
    "question": "Theo Điều 5 Luật Hỗ trợ doanh nghiệp nhỏ và vừa (Luật số 04/2017/QH14), doanh nghiệp siêu nhỏ trong lĩnh vực thương mại và dịch vụ được xác định căn cứ vào những tiêu chí cụ thể nào về số lao động và tài chính?",
    "ground_truth_answer": "Doanh nghiệp siêu nhỏ trong lĩnh vực thương mại, dịch vụ sử dụng lao động có tham gia bảo hiểm xã hội bình quân năm không quá 10 người và đáp ứng một trong hai tiêu chí: tổng doanh thu của năm không quá 10 tỷ đồng hoặc tổng nguồn vốn của năm không quá 3 tỷ đồng.",
    "ground_truth_contexts": [
      "[Luật số: 04/2017/QH14] Điều 5. Tiêu chí xác định doanh nghiệp nhỏ và vừa: 1. Doanh nghiệp siêu nhỏ trong lĩnh vực nông nghiệp, lâm nghiệp, thủy sản và lĩnh vực công nghiệp, xây dựng... Trong lĩnh vực thương mại, dịch vụ sử dụng lao động có tham gia bảo hiểm xã hội bình quân năm không quá 10 người và tổng doanh thu của năm không quá 10 tỷ đồng hoặc tổng nguồn vốn của năm không quá 3 tỷ đồng."
    ]
  },
  {
    "id": 94,
    "category": "target_audience_sme_lse",
    "question": "Theo Quyết định số 433/QĐ-TTg, mục tiêu cụ thể đặt ra đến năm 2030 đối với việc chuyển đổi số cho các doanh nghiệp nhỏ và vừa (SME) là gì?",
    "ground_truth_answer": "Theo Quyết định 433/QĐ-TTg, mục tiêu đến năm 2030 là 100% doanh nghiệp nhỏ và vừa được tiếp cận, nâng cao nhận thức về chuyển đổi số; tối thiểu 200.000 doanh nghiệp nhỏ và vừa được nhận các hỗ trợ từ Đề án như sử dụng công cụ tự đánh giá mức độ sẵn sàng chuyển đổi số, hỗ trợ tư vấn và giải pháp chuyển đổi số.",
    "ground_truth_contexts": [
      "[Quyết định số: 433/QĐ-TTg] Điều 1. Mục tiêu: Đến năm 2030: 100% doanh nghiệp nhỏ và vừa được tiếp cận, nâng cao nhận thức về chuyển đổi số; tối thiểu 200.000 doanh nghiệp nhỏ và vừa được nhận các hỗ trợ từ Đề án..."
    ]
  },
  {
    "id": 95,
    "category": "target_audience_sme_lse",
    "question": "Theo Nghị quyết số 57-NQ/TW của Bộ Chính trị, Đảng và Nhà nước định hướng cơ chế, chính sách hỗ trợ hình thành và phát triển các doanh nghiệp công nghệ số chiến lược quy mô lớn trong nước nhằm mục đích gì?",
    "ground_truth_answer": "Có cơ chế, chính sách hỗ trợ hình thành và phát triển một số doanh nghiệp công nghệ số chiến lược trong nước quy mô lớn để phát triển hạ tầng số, dẫn dắt chuyển đổi số quốc gia và đủ năng lực cạnh tranh quốc tế.",
    "ground_truth_contexts": [
      "[Nghị quyết số: 57-NQ/TW] Mục 6. Thúc đẩy mạnh mẽ hoạt động khoa học, công nghệ, đổi mới sáng tạo và chuyển đổi số trong doanh nghiệp: Có cơ chế, chính sách hỗ trợ hình thành và phát triển một số doanh nghiệp công nghệ số chiến lược trong nước quy mô lớn để phát triển hạ tầng số, dẫn dắt chuyển đổi số quốc gia và đủ năng lực cạnh tranh quốc tế."
    ]
  },
  {
    "id": 96,
    "category": "industry_domain_specific",
    "question": "Theo Nghị quyết số 57-NQ/TW của Bộ Chính trị, việc đẩy mạnh ứng dụng công nghệ số và sản xuất thông minh được định hướng tập trung vào những ngành, lĩnh vực trọng điểm nào?",
    "ground_truth_answer": "Đẩy mạnh sản xuất thông minh trong các ngành, lĩnh vực trọng điểm gồm: Nông nghiệp, thương mại, tài chính, giáo dục, y tế, giao thông, logistics.",
    "ground_truth_contexts": [
      "[Nghị quyết số: 57-NQ/TW] Mục 6: Đẩy mạnh tiêu dùng sản phẩm, dịch vụ trên môi trường số, bảo đảm kinh tế số các ngành, lĩnh vực chiếm tối thiểu 70% kinh tế số; đẩy mạnh sản xuất thông minh trong các ngành, lĩnh vực: Nông nghiệp, thương mại, tài chính, giáo dục, y tế, giao thông, logistics."
    ]
  },
  {
    "id": 97,
    "category": "industry_domain_specific",
    "question": "Theo bảng quan hệ phụ thuộc các giải pháp của ngành 'Logistics' trong Phụ lục 3 của Quyết định 1567/QĐ-BKHCN, giải pháp 'Control Tower - Quản lý toàn bộ chuỗi cung ứng trên 1 nền tảng' phụ thuộc vào giải pháp nào và vì lý do gì?",
    "ground_truth_answer": "Giải pháp 'Control Tower - Quản lý toàn bộ chuỗi cung ứng trên 1 nền tảng' phụ thuộc vào giải pháp 'Hệ thống vận hành logistics toàn diện (có tích hợp WMS-TMS-OMS)' vì lý do: Control Tower tổng hợp toàn bộ dữ liệu chuỗi cung ứng từ hệ thống logistics tích hợp.",
    "ground_truth_contexts": [
      "[Quyết định số: 1567/QĐ-BKHCN] Phụ lục 3 - BẢNG QUAN HỆ PHỤ THUỘC CÁC GIẢI PHÁP THEO TỪNG NGÀNH\n15. Logistics\n| STT | Giải pháp số | Nhóm giải pháp | Phụ thuộc vào | Lý do phụ thuộc |\n| 13 | Control Tower - Quản lý toàn bộ chuỗi cung ứng trên 1 nền tảng | Quản trị điều hành | Hệ thống vận hành logistics toàn diện (có tích hợp WMS-TMS-OMS) | Control Tower tổng hợp toàn bộ dữ liệu chuỗi cung ứng từ hệ thống logistics tích hợp. |"
    ]
  },
  {
    "id": 98,
    "category": "industry_domain_specific",
    "question": "Theo bảng quan hệ phụ thuộc các giải pháp của ngành 'Dược phẩm' trong Phụ lục 3 của Quyết định 1567/QĐ-BKHCN, giải pháp 'Tích hợp nền tảng bán hàng đa kênh (nhà thuốc, website, app)' phụ thuộc vào giải pháp nào và lý do phụ thuộc cụ thể là gì?",
    "ground_truth_answer": "Giải pháp 'Tích hợp nền tảng bán hàng đa kênh (nhà thuốc, website, app)' phụ thuộc vào giải pháp 'Phần mềm bán hàng, quản lý đơn hàng' vì lý do: Bán hàng đa kênh cần đồng bộ hóa dữ liệu đơn hàng.",
    "ground_truth_contexts": [
      "[Quyết định số: 1567/QĐ-BKHCN] Phụ lục 3 - BẢNG QUAN HỆ PHỤ THUỘC CÁC GIẢI PHÁP THEO TỪNG NGÀNH\n11. Dược phẩm\n| STT | Giải pháp số | Nhóm giải pháp | Phụ thuộc vào | Lý do phụ thuộc |\n| 3 | Tích hợp nền tảng bán hàng đa kênh (nhà thuốc, website, app) | Quản lý vận hành | Phần mềm bán hàng, quản lý đơn hàng | Bán hàng đa kênh cần đồng bộ hóa dữ liệu đơn hàng. |"
    ]
  },
  {
    "id": 99,
    "category": "industry_domain_specific",
    "question": "Theo bảng quan hệ phụ thuộc các giải pháp của ngành 'Nông nghiệp' trong Phụ lục 3 của Quyết định 1567/QĐ-BKHCN, giải pháp 'Dự báo sâu bệnh, thời tiết bằng AI' phụ thuộc vào giải pháp nào và vì lý do gì?",
    "ground_truth_answer": "Giải pháp 'Dự báo sâu bệnh, thời tiết bằng AI' phụ thuộc vào giải pháp 'Giám sát nhiệt độ, độ ẩm bằng loT' vì lý do: AI cần dữ liệu môi trường để dự báo sâu bệnh và thời tiết.",
    "ground_truth_contexts": [
      "[Quyết định số: 1567/QĐ-BKHCN] Phụ lục 3 - BẢNG QUAN HỆ PHỤ THUỘC CÁC GIẢI PHÁP THEO TỪNG NGÀNH\n16. Nông nghiệp và Chế biến nông sản\n| STT | Giải pháp số | Nhóm giải pháp | Phụ thuộc vào | Lý do phụ thuộc |\n| 3 | Dự báo sâu bệnh, thời tiết bằng AI | Quản lý vận hành | Giám sát nhiệt độ, độ ẩm bằng loT | AI cần dữ liệu môi trường để dự báo sâu bệnh và thời tiết. |"
    ]
  },
  {
    "id": 100,
    "category": "industry_domain_specific",
    "question": "Theo bảng quan hệ phụ thuộc các giải pháp của ngành 'Nông nghiệp' trong Phụ lục 3 của Quyết định 1567/QĐ-BKHCN, giải pháp 'Phần mềm truy xuất theo tiêu chuẩn quốc tế (GlobalGAP, HACCP...)' phụ thuộc vào giải pháp nào và vì lý do gì?",
    "ground_truth_answer": "Giải pháp 'Phần mềm truy xuất theo tiêu chuẩn quốc tế (GlobalGAP, HACCP...)' phụ thuộc vào giải pháp 'Hệ thống quản lý truy xuất nguồn gốc' vì lý do: Truy xuất theo tiêu chuẩn cần dữ liệu nguồn gốc nông sản.",
    "ground_truth_contexts": [
      "[Quyết định số: 1567/QĐ-BKHCN] Phụ lục 3 - BẢNG QUAN HỆ PHỤ THUỘC CÁC GIẢI PHÁP THEO TỪNG NGÀNH\n16. Nông nghiệp và Chế biến nông sản\n| STT | Giải pháp số | Nhóm giải pháp | Phụ thuộc vào | Lý do phụ thuộc |\n| 13 | Phần mềm truy xuất theo tiêu chuẩn quốc tế (GlobalGAP, HACCP...) | Quản lý vận hành | Hệ thống quản lý truy xuất nguồn gốc | Truy xuất theo tiêu chuẩn cần dữ liệu nguồn gốc nông sản. |"
    ]
  }
]

data.extend(new_items)
print(f"Tổng số câu hỏi sau khi thêm 10 mẫu mới: {len(data)}")

with open(testset_path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"💾 Đã lưu 100 câu hỏi vào {testset_path}")
