import sys
if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
import json
from pathlib import Path

testset_path = Path("data_preprocessing/experiments/golden_testset_new.json")

with open(testset_path, "r", encoding="utf-8") as f:
    data = json.load(f)

# Lọc bỏ nếu đã có id >= 101
data = [item for item in data if item.get("id") <= 100]

new_20_natural_queries = [
  {
    "id": 101,
    "category": "natural_user_query",
    "question": "Dữ liệu cá nhân cơ bản của công dân bao gồm những thông tin nào?",
    "ground_truth_answer": "Dữ liệu cá nhân cơ bản bao gồm: Họ, chữ đệm và tên khai sinh; ngày, tháng, năm sinh; giới tính; nơi sinh, nơi thường trú, nơi tạm trú, nơi ở hiện tại; quốc tịch; hình ảnh cá nhân; số điện thoại, số CCCD/định danh cá nhân, số hộ chiếu, số bảo hiểm y tế; tình trạng hôn nhân và thông tin về mối quan hệ gia đình.",
    "ground_truth_contexts": [
      "[Nghị định số: 13/2023/NĐ-CP] Điều 2. Giải thích từ ngữ: 3. Dữ liệu cá nhân cơ bản bao gồm: Họ, chữ đệm và tên khai sinh... Ngày, tháng, năm sinh; Giới tính; Nơi sinh, nơi thường trú, nơi tạm trú, nơi ở hiện tại; Quốc tịch; Hình ảnh của cá nhân; Số điện thoại, số chứng minh nhân dân, số định danh cá nhân, số hộ chiếu..."
    ]
  },
  {
    "id": 102,
    "category": "natural_user_query",
    "question": "Dữ liệu cá nhân nhạy cảm là gì và bao gồm những loại thông tin nào?",
    "ground_truth_answer": "Dữ liệu cá nhân nhạy cảm là dữ liệu gắn liền với quyền riêng tư của cá nhân mà khi bị xâm phạm sẽ gây ảnh hưởng trực tiếp tới quyền lợi hợp pháp, bao gồm: Quan điểm chính trị, tôn giáo; tình trạng sức khỏe trong bệnh án; nguồn gốc di truyền, sinh trắc học; xu hướng tình dục; dữ liệu tội phạm; dữ liệu vị trí và thông tin tài khoản, tiền gửi ngân hàng.",
    "ground_truth_contexts": [
      "[Nghị định số: 13/2023/NĐ-CP] Điều 2. Giải thích từ ngữ: 4. Dữ liệu cá nhân nhạy cảm là dữ liệu cá nhân gắn liền với quyền riêng tư của cá nhân mà khi bị xâm phạm sẽ gây ảnh hưởng trực tiếp tới quyền và lợi ích hợp pháp... gồm quan điểm chính trị, tôn giáo; tình trạng sức khỏe; thông tin di truyền, sinh trắc học; xu hướng tình dục; dữ liệu vị trí..."
    ]
  },
  {
    "id": 103,
    "category": "natural_user_query",
    "question": "Khi xảy ra sự cố lộ lọt dữ liệu cá nhân thì doanh nghiệp phải thông báo cho Bộ Công an trong thời hạn bao lâu?",
    "ground_truth_answer": "Doanh nghiệp (Bên Kiểm soát dữ liệu cá nhân) phải thông báo cho Bộ Công an (Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao) chậm nhất là 72 giờ sau khi xảy ra hành vi vi phạm hoặc phát hiện sự cố lộ lọt dữ liệu cá nhân.",
    "ground_truth_contexts": [
      "[Nghị định số: 13/2023/NĐ-CP] Điều 23. Thông báo vi phạm quy định về bảo vệ dữ liệu cá nhân: 1. Trường hợp phát hiện xảy ra vi phạm quy định bảo vệ dữ liệu cá nhân, Bên Kiểm soát dữ liệu cá nhân thông báo cho Bộ Công an chậm nhất 72 giờ sau khi xảy ra hành vi vi phạm..."
    ]
  },
  {
    "id": 104,
    "category": "natural_user_query",
    "question": "Nhà nước hỗ trợ mặt bằng sản xuất cho doanh nghiệp nhỏ và vừa như thế nào?",
    "ground_truth_answer": "Ủy ban nhân dân cấp tỉnh trình Hội đồng nhân dân cùng cấp quyết định bố trí quỹ đất để hình thành, phát triển cụm công nghiệp, khu chế biến tập trung cho doanh nghiệp nhỏ và vừa; đồng thời thực hiện hỗ trợ giá thuê mặt bằng tại các khu công nghiệp, cụm công nghiệp.",
    "ground_truth_contexts": [
      "[Luật số: 04/2017/QH14] Điều 11. Hỗ trợ mặt bằng sản xuất: 1. Căn cứ vào điều kiện quỹ đất thực tế tại địa phương, Ủy ban nhân dân cấp tỉnh trình Hội đồng nhân dân cùng cấp quyết định bố trí quỹ đất để hình thành, phát triển cụm công nghiệp... Hỗ trợ giá thuê mặt bằng cho doanh nghiệp nhỏ và vừa..."
    ]
  },
  {
    "id": 105,
    "category": "natural_user_query",
    "question": "Doanh nghiệp nhỏ và vừa được hỗ trợ những gì để tiếp cận nguồn vốn tín dụng?",
    "ground_truth_answer": "Doanh nghiệp nhỏ và vừa được các tổ chức tín dụng cấp tín dụng dựa trên xếp hạng tín nhiệm và biện pháp bảo đảm phù hợp; được Quỹ bảo lãnh tín dụng doanh nghiệp nhỏ và vừa cấp bảo lãnh tín dụng khi vay vốn.",
    "ground_truth_contexts": [
      "[Luật số: 04/2017/QH14] Điều 9. Hỗ trợ tiếp cận tín dụng: 1. Trong từng thời kỳ, Chính phủ quyết định chính sách tín dụng ưu đãi hỗ trợ doanh nghiệp nhỏ và vừa... Quỹ bảo lãnh tín dụng doanh nghiệp nhỏ và vừa thực hiện cấp bảo lãnh tín dụng cho doanh nghiệp nhỏ và vừa..."
    ]
  },
  {
    "id": 106,
    "category": "natural_user_query",
    "question": "Thông điệp dữ liệu có giá trị pháp lý tương đương văn bản gốc khi đáp ứng điều kiện nào?",
    "ground_truth_answer": "Thông điệp dữ liệu có giá trị như bản gốc khi: (1) Thông tin được bảo đảm toàn vẹn kể từ khi được khởi tạo lần đầu dưới dạng hoàn chỉnh; (2) Thông tin có thể truy cập và sử dụng được dưới dạng hoàn chỉnh khi cần thiết.",
    "ground_truth_contexts": [
      "[Luật số: 20/2023/QH15] Điều 10. Thông điệp dữ liệu có giá trị như bản gốc: Thông điệp dữ liệu được sử dụng và có giá trị như bản gốc khi đáp ứng đủ các yêu cầu: 1. Thông tin trong thông điệp dữ liệu được bảo đảm toàn vẹn... 2. Thông tin có thể truy cập và sử dụng được dưới dạng hoàn chỉnh khi cần thiết."
    ]
  },
  {
    "id": 107,
    "category": "natural_user_query",
    "question": "Chữ ký điện tử chuyên dùng bảo đảm an toàn có giá trị pháp lý như thế nào?",
    "ground_truth_answer": "Chữ ký điện tử chuyên dùng bảo đảm an toàn hoặc chữ ký số có giá trị pháp lý tương đương chữ ký tay của cá nhân; đối với cơ quan, tổ chức thì có giá trị pháp lý tương đương con dấu của cơ quan, tổ chức đó.",
    "ground_truth_contexts": [
      "[Luật số: 20/2023/QH15] Điều 23. Giá trị pháp lý của chữ ký điện tử: 2. Chữ ký điện tử chuyên dùng bảo đảm an toàn hoặc chữ ký số có giá trị pháp lý tương đương chữ ký của cá nhân... 3. Có giá trị pháp lý tương đương con dấu của cơ quan, tổ chức..."
    ]
  },
  {
    "id": 108,
    "category": "natural_user_query",
    "question": "Hợp đồng lao động điện tử cần có những thông tin cơ bản nào trên nền tảng số?",
    "ground_truth_answer": "Hợp đồng lao động điện tử phải có mã ID định danh duy nhất do Nền tảng hợp đồng lao động điện tử cấp, thông tin người sử dụng lao động, thông tin người lao động (họ tên, mã định danh cá nhân), vị trí công việc, tiền lương và chữ ký điện tử hợp lệ của các bên.",
    "ground_truth_contexts": [
      "[Thông tư số: 08/2026/TT-BNV] Điều 4. Quy định về mã ID và cấu trúc dữ liệu hợp đồng lao động điện tử: Hợp đồng lao động điện tử phải có mã định danh hợp đồng duy nhất do Nền tảng hợp đồng lao động điện tử cấp..."
    ]
  },
  {
    "id": 109,
    "category": "natural_user_query",
    "question": "Hệ thống thông tin cấp độ 3 là loại hệ thống thông tin như thế nào?",
    "ground_truth_answer": "Hệ thống thông tin cấp độ 3 là hệ thống thông tin phục vụ hoạt động của các cơ quan, tổ chức hoặc cung cấp dịch vụ công trực tuyến quy mô cấp tỉnh, cấp bộ mà khi bị sự cố sẽ làm tổn hại nghiêm trọng đến trật tự công cộng, hoạt động quản trị hoặc sản xuất.",
    "ground_truth_contexts": [
      "[Thông tư số: 12/2022/TT-BTTTT] Điều 8. Thuyết minh cấp độ an toàn hệ thống thông tin: Hệ thống thông tin cấp độ 3 là hệ thống thông tin có tính chất quan trọng, phục vụ hoạt động của các cơ quan, tổ chức hoặc cung cấp dịch vụ công trực tuyến quy mô cấp tỉnh, cấp bộ..."
    ]
  },
  {
    "id": 110,
    "category": "natural_user_query",
    "question": "Hệ thống thông tin cấp độ 5 đòi hỏi phương án bảo đảm an toàn thông tin định kỳ như thế nào?",
    "ground_truth_answer": "Hệ thống thông tin cấp độ 5 là hệ thống thông tin đặc biệt quan trọng quốc gia, yêu cầu kiểm soát truy cập, mã hóa, giám sát 24/7 và bắt buộc phải thực hiện kiểm tra, đánh giá an toàn thông tin định kỳ ít nhất 01 lần trong 06 tháng.",
    "ground_truth_contexts": [
      "[Thông tư số: 12/2022/TT-BTTTT] Điều 10. Phương án bảo đảm an toàn thông tin đối với từng cấp độ: 5. Phương án bảo đảm an toàn hệ thống thông tin cấp độ 5 phải đáp ứng yêu cầu cao nhất... kiểm tra đánh giá định kỳ 6 tháng/lần..."
    ]
  },
  {
    "id": 111,
    "category": "natural_user_query",
    "question": "Thang đo mức độ chuyển đổi số doanh nghiệp chia thành bao nhiêu mức và mức 1 là mức gì?",
    "ground_truth_answer": "Thang đo mức độ chuyển đổi số doanh nghiệp chia thành 6 mức (từ Mức 1 đến Mức 6). Trong đó, Mức 1 - Khởi động là mức doanh nghiệp chưa thực hiện chuyển đổi số hoặc mới thực hiện ở mức độ sự vụ, chưa có quy trình định hướng rõ ràng, tỷ lệ chuyển đổi dưới 25%.",
    "ground_truth_contexts": [
      "[Quyết định số: 1567/QĐ-BKHCN] Phụ lục 2 > A. GIỚI THIỆU CHUNG > 3. Thang đo xếp hạng: Dựa vào tổng điểm đánh giá, các mức độ chuyển đổi số được phiên ra: Mức 1 - Khởi động: Doanh nghiệp chưa thực hiện chuyển đổi số hoặc có thực hiện ở mức độ sự vụ... tỷ lệ chuyển đổi dưới 25%."
    ]
  },
  {
    "id": 112,
    "category": "natural_user_query",
    "question": "Doanh nghiệp chuyển đổi số ở Mức 4 (Nâng cao) có những đặc điểm nổi bật nào?",
    "ground_truth_answer": "Ở Mức 4 - Nâng cao, chuyển đổi số được thực hiện đồng bộ, liên tục và chuyên sâu trên tất cả các trụ cột; các quy trình hoạt động, quản trị và sản xuất kinh doanh đều được số hóa và liên kết liền mạch, ứng dụng phân tích dữ liệu số để ra quyết định.",
    "ground_truth_contexts": [
      "[Quyết định số: 1567/QĐ-BKHCN] Phụ lục 2 > A. GIỚI THIỆU CHUNG > 3. Thang đo xếp hạng: Mức 4 - Nâng cao: Chuyển đổi số được thực hiện một cách đồng bộ, liên tục và chuyên sâu trên tất cả các trụ cột..."
    ]
  },
  {
    "id": 113,
    "category": "natural_user_query",
    "question": "Mục tiêu kinh tế số quốc gia đến năm 2025 đặt ra tỷ trọng đóng góp bao nhiêu phần trăm GDP?",
    "ground_truth_answer": "Mục tiêu đến năm 2025, kinh tế số chiếm 20% GDP của cả nước; tỷ trọng kinh tế số trong từng ngành, lĩnh vực đạt tối thiểu 10%.",
    "ground_truth_contexts": [
      "[Quyết định số: 749/QĐ-TTg] Điều 1. Mục tiêu cơ bản đến năm 2025: Kinh tế số chiếm 20% GDP; Tỷ trọng kinh tế số trong từng ngành, lĩnh vực đạt tối thiểu 10%..."
    ]
  },
  {
    "id": 114,
    "category": "natural_user_query",
    "question": "Người dân tại địa phương được nâng cao nhận thức và phổ cập kỹ năng số thông qua lực lượng nào?",
    "ground_truth_answer": "Người dân được nâng cao nhận thức và phổ cập kỹ năng số trực tiếp thông qua Tổ công nghệ số cộng đồng tại các thôn, bản, tổ dân phố, phối hợp cùng các nền tảng học trực tuyến mở (MOOC) và doanh nghiệp công nghệ.",
    "ground_truth_contexts": [
      "[Quyết định số: 146/QĐ-TTg] Điều 1. Nhiệm vụ và giải pháp: Phát huy vai trò của Tổ công nghệ số cộng đồng, phổ cập kỹ năng số cho người dân, người lao động trong các doanh nghiệp..."
    ]
  },
  {
    "id": 115,
    "category": "natural_user_query",
    "question": "Mục tiêu phổ cập chuyển đổi số cho doanh nghiệp nhỏ và vừa đến năm 2030 phấn đấu đạt bao nhiêu phần trăm?",
    "ground_truth_answer": "Đến năm 2030, phấn đấu 100% doanh nghiệp nhỏ và vừa được tiếp cận, nâng cao nhận thức về chuyển đổi số; tối thiểu 200.000 doanh nghiệp nhỏ và vừa được hỗ trợ sử dụng các công cụ, giải pháp chuyển đổi số.",
    "ground_truth_contexts": [
      "[Quyết định số: 433/QĐ-TTg] Điều 1. Mục tiêu cụ thể: Đến năm 2030: 100% doanh nghiệp nhỏ và vừa được tiếp cận, nâng cao nhận thức về chuyển đổi số; tối thiểu 200.000 doanh nghiệp nhỏ và vừa được nhận các hỗ trợ..."
    ]
  },
  {
    "id": 116,
    "category": "natural_user_query",
    "question": "Dữ liệu được Đảng và Nhà nước xác định có vai trò như thế nào trong nền kinh tế số?",
    "ground_truth_answer": "Dữ liệu được xác định là nguồn tài nguyên tư liệu sản xuất quan trọng mới; Nhà nước chủ trương xác lập quyền sở hữu, kinh doanh dữ liệu, phát triển kinh tế dữ liệu, thị trường dữ liệu và các sàn giao dịch dữ liệu.",
    "ground_truth_contexts": [
      "[Nghị quyết số: 57-NQ/TW] Mục 5: Có cơ chế, chính sách bảo đảm dữ liệu thành nguồn tài nguyên tư liệu sản xuất quan trọng. Xác lập quyền sở hữu, kinh doanh dữ liệu và phân phối giá trị tạo ra từ dữ liệu..."
    ]
  },
  {
    "id": 117,
    "category": "natural_user_query",
    "question": "Ứng dụng VNeID và tài khoản định danh điện tử mức 2 được sử dụng thay thế giấy tờ gì?",
    "ground_truth_answer": "Tài khoản định danh điện tử mức 2 trên ứng dụng VNeID có giá trị tương đương việc xuất trình thẻ Căn cước công dân gắn chip trong thực hiện các thủ tục hành chính, dịch vụ công và các giao dịch dân sự.",
    "ground_truth_contexts": [
      "[Quyết định số: 826/QĐ-TTg] Mục tiêu cụ thể Đề án 06: Triển khai thúc đẩy sử dụng tài khoản định danh điện tử VNeID trong các giao dịch, thủ tục hành chính, thay thế các giấy tờ truyền thống..."
    ]
  },
  {
    "id": 118,
    "category": "natural_user_query",
    "question": "Nhà nước có những hỗ trợ gì để doanh nghiệp công nghệ số Việt Nam mở rộng kinh doanh ra nước ngoài?",
    "ground_truth_answer": "Nhà nước hỗ trợ kết nối mạng lưới đối tác quốc tế, xúc tiến thương mại số, hỗ trợ tư vấn pháp lý và bảo hộ sở hữu trí tuệ tại nước ngoài, tạo điều kiện thuận lợi về thủ tục đầu tư ra nước ngoài cho doanh nghiệp công nghệ số.",
    "ground_truth_contexts": [
      "[Quyết định số: 982/QĐ-TTg] Điều 1. Nhiệm vụ và giải pháp: Hỗ trợ các doanh nghiệp công nghệ số Việt Nam mở rộng thị trường, tham gia các chuỗi cung ứng toàn cầu, bảo hộ sở hữu trí tuệ và xúc tiến thương mại quốc tế..."
    ]
  },
  {
    "id": 119,
    "category": "natural_user_query",
    "question": "Chỉ tiêu độ phủ sóng mạng 5G đến năm 2030 yêu cầu đạt bao nhiêu phần trăm dân số?",
    "ground_truth_answer": "Đến năm 2030, mạng băng rộng di động 5G được đặt chỉ tiêu phủ sóng tối thiểu 99% dân số cả nước, tạo nền tảng phát triển Internet vạn vật (IoT) và sản xuất thông minh.",
    "ground_truth_contexts": [
      "[Nghị quyết số: 71/NQ-CP] Phụ lục II: Chỉ tiêu phát triển hạ tầng số đến năm 2030: Mạng băng rộng di động 5G phủ sóng tối thiểu 99% dân số..."
    ]
  },
  {
    "id": 120,
    "category": "natural_user_query",
    "question": "Mục đích của việc xây dựng các nền tảng số dùng chung quốc gia trong quản lý nhà nước là gì?",
    "ground_truth_answer": "Nền tảng số dùng chung quốc gia nhằm đưa toàn bộ hoạt động của các cơ quan trong hệ thống chính trị lên môi trường số, bảo đảm liên thông, đồng bộ dữ liệu, tránh đầu tư trùng lặp, tăng cường giám sát điều hành thông minh và nâng cao hiệu lực quản lý.",
    "ground_truth_contexts": [
      "[Nghị quyết số: 57-NQ/TW] Mục 5: Có kế hoạch và lộ trình đưa toàn bộ hoạt động của các cơ quan trong hệ thống chính trị lên môi trường số, bảo đảm liên thông, đồng bộ... Xây dựng nền tảng số dùng chung quốc gia, phát triển hệ thống giám sát, điều hành thông minh..."
    ]
  }
]

data.extend(new_20_natural_queries)
print(f"Tổng số câu hỏi sau khi thêm 20 mẫu câu hỏi tự nhiên: {len(data)}")

with open(testset_path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"💾 Đã lưu 120 câu hỏi vào {testset_path}")
