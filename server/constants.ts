import { Industry, Solution } from "./types.js";

export const INDUSTRIES: Industry[] = [
  { id: 1, name: "Bán lẻ", description: "Các doanh nghiệp bán buôn, bán lẻ sản phẩm tiêu dùng, chuỗi cửa hàng.", sector: "Thương mại & Bán lẻ" },
  { id: 2, name: "Sắt thép", description: "Doanh nghiệp sản xuất, gia công, cắt mạ và thương mại sắt thép, kim loại.", sector: "Sản xuất & Công nghiệp" },
  { id: 3, name: "Du lịch, lữ hành", description: "Đơn vị lữ hành quốc tế, nội địa, đại lý du lịch đặt tour.", sector: "Dịch vụ" },
  { id: 4, name: "Ô tô – Xe máy", description: "Đại lý phân phối xe, phụ tùng và cung ứng dịch vụ bảo dưỡng ô tô xe máy.", sector: "Thương mại & Bán lẻ" },
  { id: 5, name: "Sức khỏe, sắc đẹp", description: "Hệ thống spa, thẩm mỹ viện, phòng khám nha khoa, phân phối mỹ phẩm.", sector: "Dịch vụ" },
  { id: 6, name: "Môi trường", description: "Doanh nghiệp vệ sinh môi trường, xử lý chất thải, tái chế rác.", sector: "Xây dựng & Môi trường" },
  { id: 7, name: "Vận tải hành khách", description: "Doanh nghiệp vận tải, xe khách tuyến cố định, hợp đồng dã ngoại.", sector: "Dịch vụ" },
  { id: 8, name: "Giáo dục đào tạo", description: "Trường tư thục, trung tâm ngoại ngữ, EdTech đào tạo trực tuyến học tập.", sector: "Dịch vụ" },
  { id: 10, name: "Bất động sản", description: "Chủ đầu tư, sàn giao dịch môi giới và quản lý vận hành bất động sản.", sector: "Dịch vụ" },
  { id: 9, name: "Lưu trú, khách sạn", description: "Cơ sở lưu trú homestay, khách sạn từ 1-5 sao, khu resort.", sector: "Dịch vụ" },
  { id: 11, name: "Dược phẩm", description: "Sản xuất phân phối dược phẩm, chuỗi nhà thuốc điện tử bán lẻ.", sector: "Dịch vụ" },
  { id: 12, name: "Dịch vụ kế toán", description: "Đại lý tư vấn tài chính báo cáo thuế cá nhân doanh nghiệp chuyên nghiệp.", sector: "Dịch vụ" },
  { id: 13, name: "Ăn uống, nhà hàng (FnB)", description: "Quán cafe trà sữa, nhà hàng ẩm thực và bếp trên mây cloud kitchen.", sector: "Dịch vụ" },
  { id: 14, name: "Cao su", description: "Sản xuất săm lốp, chế biến cao su tự nhiên và nhựa kỹ thuật.", sector: "Sản xuất & Công nghiệp" },
  { id: 15, name: "Logistics", description: "Công nghiệp vận tải kho bãi 3PL/4PL và điều phối chuỗi giao nhận.", sector: "Dịch vụ" },
  { id: 16, name: "Nông nghiệp", description: "Các trang trại trồng trọt, chuỗi chăn nuôi và sơ chế nông lâm sản.", sector: "Nông - Lâm - Thủy sản" },
  { id: 17, name: "Nhựa", description: "Doanh nghiệp ép màng nhựa mỏng, chế tạo khuôn cán màng phức hợp.", sector: "Sản xuất & Công nghiệp" },
  { id: 18, name: "May mặc", description: "Xưởng may gia công xuất khẩu CMT hay nhãn hàng thời trang thiết kế.", sector: "Sản xuất & Công nghiệp" },
  { id: 19, name: "Gas - Xăng dầu", description: "Điểm bán lẻ gas dân dụng, xăng dầu đầu mối đa kênh bồn chứa.", sector: "Thương mại & Bán lẻ" },
  { id: 20, name: "Thiết bị y tế", description: "Cung ứng, bảo trì thiết bị phòng mổ, X-quang, máy siêu âm bệnh viện.", sector: "Dịch vụ" },
  { id: 21, name: "Khoáng sản", description: "Mỏ khai thác than đá, cát thạch anh luyện kim ranh giới mỏ.", sector: "Sản xuất & Công nghiệp" },
  { id: 22, name: "Thủy sản", description: "Xưởng đông lạnh nuôi trồng tôm cá xuất khẩu, truy xuất HACCP.", sector: "Nông - Lâm - Thủy sản" },
  { id: 23, name: "Bao bì", description: "In ấn thiết xuất vỏ carton giấy mỏng, bao bì nhựa thực phẩm.", sector: "Sản xuất & Công nghiệp" },
  { id: 24, name: "Giấy", description: "Sản xuất bột giấy nguyên liệu tự động hóa đo lường dây chuyền.", sector: "Sản xuất & Công nghiệp" },
  { id: 25, name: "Xây dựng", description: "Nhà thầu thi công hạ tầng dân dụng kỹ thuật, môi trường mô hình BIM.", sector: "Xây dựng & Môi trường" }
];

export const INDUSTRY_SOLUTIONS: Record<number, Solution[]> = {
  1: [
    { code: "Digital_Library", name: "Thư viện nội dung số (video, học liệu)", group: "Quản lý vận hành" },
    { code: "LMS_Core", name: "Nền tảng học tập trực tuyến (LMS)", group: "Quản lý vận hành", depends_on_code: "Digital_Library", reason: "LMS cần có thư viện nội dung số làm học liệu giảng dạy." },
    { code: "Virtual_Class", name: "Phòng học ảo (Zoom, MS Teams, Google Meet)", group: "Quản lý vận hành", depends_on_code: "LMS_Core", reason: "Phòng học ảo tích hợp tổ chức buổi học trực tuyến qua LMS." },
    { code: "Mobile_LMS", name: "App học tập trên di động (Mobile App)", group: "Quản lý vận hành", depends_on_code: "LMS_Core", reason: "App mobile là cổng truy cập nhanh, kết nối cơ sở dữ liệu LMS." },
    { code: "Web_LMS", name: "Website học mẫu đăng ký khóa học", group: "Quản lý vận hành", depends_on_code: "LMS_Core", reason: "Website là giao diện chính giúp người học tiếp cận học liệu LMS." },
    { code: "Auto_Grade", name: "Tự động hóa chấm bài, thi kiểm tra", group: "Quản lý vận hành", depends_on_code: "LMS_Core", reason: "Chấm thi tự động chạy trên dữ liệu đề thi LMS." },
    { code: "Tracking_Progress", name: "Quản lý tiến độ và kết quả học viên", group: "Quản lý vận hành", depends_on_code: "LMS_Core", reason: "Tiến trình ghi nhận tuần tự theo lịch trình học tập LMS." },
    { code: "AI_Teaching", name: "Công cụ giảng dạy tích hợp AI", group: "Quản lý vận hành", depends_on_code: "LMS_Core", reason: "AI tích hợp lấy học liệu LMS để tạo lộ trình cá nhân hóa." },
    { code: "Online_Test", name: "Khảo thí trực tuyến", group: "Quản lý vận hành", depends_on_code: "LMS_Core", reason: "Đề thi khảo thí quản lý trực tiếp bởi LMS." },
    { code: "CRM_Edu", name: "Quản lý học viên (CRM, ERP giáo dục)", group: "Quản trị điều hành", depends_on_code: "LMS_Core", reason: "CRM/ERP lấy kết quả học tập từ LMS để đánh giá hồ sơ." },
    { code: "Online_Payment", name: "Thanh toán học phí online", group: "Quản trị điều hành", depends_on_code: "Web_LMS", reason: "Thanh toán tích hợp sau bước đăng ký môn học tại Website." },
    { code: "Auto_Scheduler", name: "Giảng viên phản hồi tự động theo lịch", group: "Quản trị điều hành", depends_on_code: "LMS_Core", reason: "Phối hợp phản hồi dựa theo lịch học ghi nhận trên LMS." },
    { code: "Learning_Corporation", name: "Giải pháp đào tạo doanh nghiệp (LXP)", group: "Quản trị điều hành", depends_on_code: "CRM_Edu", reason: "LXP và OKR cần dữ liệu tích lũy học viên từ CRM." },
    { code: "Chatbot_Edu", name: "Chăm sóc học viên tự động qua Chatbot", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "CRM_Edu", reason: "Chatbot truy vấn thông tin học viên lưu tại CRM." },
    { code: "Education_BI", name: "Hệ thống phân tích dữ liệu giáo dục chuyên sâu", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "LMS_Core", reason: "BI khai thác trực tiếp nhật ký hoạt động thô từ hệ LMS." }
  ],
  2: [
    { code: "Smart_Handheld", name: "Thiết bị cầm tay thông minh (Handheld)", group: "Quản lý vận hành" },
    { code: "Barcode_Warehouse", name: "Quản lý kho hàng bằng mã vạch", group: "Quản lý vận hành", depends_on_code: "Smart_Handheld", reason: "Hệ kho mã vạch cần thiết bị Handheld đầu cuối để quét bốc dỡ." },
    { code: "Website_Ordering", name: "Đặt hàng qua website thương mại", group: "Quản lý vận hành" },
    { code: "Cashless_Payment", name: "Thanh toán không dùng tiền mặt", group: "Quản lý vận hành", depends_on_code: "Website_Ordering", reason: "Thanh toán xử lý dựa trên đơn hàng phát sinh từ Website." },
    { code: "Scale_Sync", name: "Kết nối trạm cân, cân treo cuộn thép", group: "Quản lý vận hành", depends_on_code: "Barcode_Warehouse", reason: "Mối cân trọng lượng đồng bộ trực tiếp với Barcode của cuộn." },
    { code: "Origin_Check", name: "Hệ thống truy xuất, xác thực nguồn gốc", group: "Quản lý vận hành", depends_on_code: "Barcode_Warehouse", reason: "Xác thực nguồn gốc thông qua tem nhãn Barcode dán sẵn." },
    { code: "Global_SMM", name: "Tham gia sàn giao dịch kim loại (LME/SMM)", group: "Quản lý vận hành" },
    { code: "Accounting_Software", name: "Phần mềm kế toán", group: "Quản trị điều hành", depends_on_code: "Website_Ordering", reason: "Kế toán lấy thông tin đơn hàng từ website để hạch toán tự động." },
    { code: "CRM_Steel", name: "Quản lý khách hàng (CRM)", group: "Quản trị điều hành", depends_on_code: "Website_Ordering", reason: "CRM lưu thông tin liên hệ và lịch sử giao dịch từ Web-Ordering." },
    { code: "Web_Basic", name: "Website giới thiệu doanh nghiệp", group: "Quản trị điều hành" },
    { code: "Digital_Ads", name: "Quảng cáo số đa nền tảng", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Web_Basic", reason: "Chiến dịch quảng cáo dẫn khách tiếp cận website giới thiệu chính thức." },
    { code: "Web_Chatbot", name: "Trợ lý ảo và Chatbot tư vấn liên tục", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Web_Basic", reason: "Chatbot triển khai trực tiếp trên nền tảng Website." },
    { code: "AI_Forecast", name: "Dự báo kinh doanh tự động", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "CRM_Steel", reason: "Dự báo doanh số cần dữ liệu lịch sử cơ hội từ CRM." }
  ],
  3: [
    { code: "Online_Booking", name: "Hệ thống booking đặt tour trực tuyến", group: "Quản lý vận hành" },
    { code: "OTA_Integration", name: "Ứng dụng kết nối OTA (Online Travel Agency)", group: "Quản lý vận hành", depends_on_code: "Online_Booking", reason: "OTA đồng bộ hiển thị số phòng/chỗ trống từ Core Booking." },
    { code: "Itinerary_Software", name: "Phần mềm quản lý lịch trình chi tiết tour", group: "Quản lý vận hành", depends_on_code: "Online_Booking", reason: "Lập lịch trình dựa theo danh sách đặt chỗ của khách tại Booking chính." },
    { code: "Electronic_Ticket", name: "Hệ thống quản lý vé điện tử du lịch", group: "Quản lý vận hành", depends_on_code: "Itinerary_Software", reason: "Mã vé sinh ra khớp với lịch trình khởi hành cụ thể của tour." },
    { code: "Guide_Tool", name: "Công cụ quản lý hướng dẫn viên du lịch", group: "Quản lý vận hành", depends_on_code: "Itinerary_Software", reason: "Phân công hướng dẫn viên bám theo chuyến đi tại lịch trình." },
    { code: "Tour_ERP", name: "Phần mềm quản trị doanh nghiệp du lịch tổng thể", group: "Quản trị điều hành", depends_on_code: "Online_Booking", reason: "ERP du lịch hợp nhất doanh thu và dữ liệu đặt tour thực tế từ Core Booking." },
    { code: "Service_Booking", name: "Hệ thống quản lý đặt dịch vụ phụ trợ", group: "Quản trị điều hành", depends_on_code: "Tour_ERP", reason: "Đặt dịch vụ là mô-đun kết nối bên trong ERP du lịch." },
    { code: "CRM_Tourism", name: "Hệ quản trị khách hàng du lịch chuyên sâu", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Online_Booking", reason: "CRM cập nhật thói quen lưu trú và hành trình lịch sử từ hệ Booking." },
    { code: "Chatbot_Advisor", name: "Chatbot tự động tư vấn tour", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Online_Booking", reason: "Chatbot tra cứu tình trạng phòng và tour trống trực tiếp từ Booking." }
  ],
  4: [
    { code: "DMS_Auto", name: "Phần mềm quản lý nhà phân phối và đại lý (DMS)", group: "Quản lý vận hành" },
    { code: "Maintenance_Scheduler", name: "Hệ thống đặt lịch sửa chữa, bảo dưỡng trực tuyến", group: "Quản lý vận hành", depends_on_code: "DMS_Auto", reason: "Đặt lịch hẹn cần đồng bộ trực tiếp với dữ liệu lịch trực của thợ tại DMS." },
    { code: "Spare_Parts_Inventory", name: "Hệ thống quản lý phụ tùng, linh kiện thông minh", group: "Quản lý vận hành", depends_on_code: "DMS_Auto", reason: "Quản lý tồn kho linh kiện phụ tùng đồng bộ với mã dòng xe và định mức kỹ thuật quy chuẩn tại DMS." },
    { code: "Showroom_CRM", name: "Hệ quản lý khách hàng lái thử và mua xe/phụ tùng", group: "Quản trị điều hành", depends_on_code: "DMS_Auto", reason: "CRM lưu trữ thông tin từ khách mua xe tại DMS để thực hiện chăm sóc sau bán." },
    { code: "Car_Finance_Calculator", name: "Công cụ tính toán tài chính & trả góp tự động", group: "Quản trị điều hành", depends_on_code: "Showroom_CRM", reason: "Dự toán tài chính và tiến độ trả góp liên kết trực tiếp với dữ liệu đặt cọc xe từ CRM." },
    { code: "Auto_BI_Analytics", name: "Hệ thống phân tích doanh thu dịch vụ và phụ tùng", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "DMS_Auto", reason: "BI phân tích kết quả kinh doanh dựa trên lịch trình bán hàng và dịch vụ tại Core DMS." },
    { code: "Chatbot_Booking", name: "Trợ lý tư vấn dòng xe và phụ tùng tự động", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Maintenance_Scheduler", reason: "Chatbot kiểm tra slot sửa xe trống từ hệ thống đặt lịch tự động." }
  ],
  5: [
    { code: "Spa_Clinic_Booking", name: "Hệ thống đặt lịch hẹn và sắp xếp kỹ thuật viên", group: "Quản lý vận hành" },
    { code: "Electronic_EMR", name: "Hồ sơ bệnh án điện tử và lịch sử liệu trình chuyên nghiệp", group: "Quản lý vận hành", depends_on_code: "Spa_Clinic_Booking", reason: "Bệnh án điện tử liên kết chặt chẽ với lượt đặt hẹn chuyên sâu tại Clinic." },
    { code: "Spa_POS", name: "Phần mềm ERP/POS tính tiền bán gói liệu trình tại quầy", group: "Quản lý vận hành", depends_on_code: "Spa_Clinic_Booking", reason: "Hóa đơn dịch vụ xuất ra dựa trên số giờ đặt của khách với kỹ thuật viên." },
    { code: "Commission_Calculator", name: "Tự động tính lương thưởng hoa hồng cho kỹ thuật viên", group: "Quản trị điều hành", depends_on_code: "Spa_POS", reason: "Hệ thống tính hoa hồng dựa trên số tiền chi trả thực tế ghi nhận ở POS." },
    { code: "Beauty_CRM", name: "Hệ thống quản trị hội viên và chăm sóc khách hàng sau liệu trình", group: "Quản trị điều hành", depends_on_code: "Spa_Clinic_Booking", reason: "CRM theo dõi thói quen chăm sóc sức khỏe của khách từ lịch sử đặt hẹn." },
    { code: "Loyalty_App", name: "Ứng dụng tích điểm thành viên điện tử thông minh", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Beauty_CRM", reason: "Mã ưu đãi chăm sóc thành viên được quản trị chung trên hệ CRM cốt lõi." },
    { code: "Social_Commerce", name: "Tích hợp bán sản phẩm và giữ chỗ qua mạng xã hội", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Spa_Clinic_Booking", reason: "Chốt đơn lẻ và đăng ký suất giữ chỗ từ MXH đồng bộ thời gian thực về hệ thống quản lý lịch đặt Spa." }
  ],
  6: [
    { code: "Sensors_IoT", name: "Trạm quan trắc tự động và cảm biến đo đạc chất lượng", group: "Quản lý vận hành" },
    { code: "Environmental_GIS", name: "Bản đồ số định vị GIS quản lý mạng lưới rác thải/nguồn nước", group: "Quản lý vận hành", depends_on_code: "Sensors_IoT", reason: "Bản đồ số GIS biểu thị trực quan tọa độ và hiện trạng của các trạm cảm biến IoT cài sẵn." },
    { code: "Waste_Fleet_GPS", name: "Hệ thống định vị GPS và điều phối xe thu gom rác chuyên dụng", group: "Quản lý vận hành", depends_on_code: "Environmental_GIS", reason: "Lộ trình thu gom tối ưu của đội xe được vẽ dựa trên lớp bản đồ rác thải GIS." },
    { code: "Client_Billing", name: "Phần mềm quản lý hộ dân thu phí và tính hóa đơn dịch vụ", group: "Quản trị điều hành" },
    { code: "Safety_Incident_App", name: "Ứng dụng ghi nhận hiện trạng và báo cáo sự cố khẩn cấp", group: "Quản trị điều hành", depends_on_code: "Waste_Fleet_GPS", reason: "Định vị báo cáo sự cố được đồng bộ cùng vị trí GPS thực tế của xe dọn." },
    { code: "Environment_BI", name: "Hệ phân tích biểu đồ tổng quan chất lượng phát thải môi trường", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Sensors_IoT", reason: "Hệ thống BI phân tích chỉ số xu hướng không khí dựa trên dữ liệu thô thu được từ IoT Sensors." },
    { code: "Feedback_Portal", name: "Cổng tiếp nhận phản ảnh ô nhiễm môi trường từ người dân", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Environmental_GIS", reason: "Phản ánh của người dân được gán nhãn vị trí cụ thể trên bản đồ số GIS để lực lượng ứng cứu tìm kiếm." }
  ],
  7: [
    { code: "Core_Ticketing", name: "Hệ thống đặt vé và quản lý sơ đồ ghế trực tuyến", group: "Quản lý vận hành" },
    { code: "GPS_Tracking_Fleet", name: "Hệ thống GPS giám sát hành trình xe di chuyển thời gian thực", group: "Quản lý vận hành", depends_on_code: "Core_Ticketing", reason: "Giám sát vị trí xe cần đối chiếu với số lượng khách thực tế đã bán vé trên tuyến." },
    { code: "Driver_App", name: "Ứng dụng di động phân lịch trình và đón nhận khách của tài xế", group: "Quản lý vận hành", depends_on_code: "Core_Ticketing", reason: "Tài xế nhận danh sách ghế trống và điểm đón trả từ ERP đặt vé trực tuyến." },
    { code: "Fuel_Management", name: "Hệ thống đo lường và giám sát định mức tiêu hao nhiên liệu", group: "Quản trị điều hành", depends_on_code: "GPS_Tracking_Fleet", reason: "Tính toán sai lệch dầu tiêu thụ dựa trên lộ trình GPS hành trình thực tế đi được." },
    { code: "ERP_Transport", name: "Quản trị lịch trình bảo dưỡng xe và hạch toán dòng tiền tổng", group: "Quản trị điều hành", depends_on_code: "Core_Ticketing", reason: "Quản trị bảo trì xe dựa trên lịch trình chuyển chuyến và dặm chạy từ Core." },
    { code: "Travel_Agency_API", name: "Cổng API đồng bộ bán vé trực tiếp với các ví điện tử/OTA", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Core_Ticketing", reason: "API tuyển kênh kéo thẳng số liệu phòng vé từ nguồn lõi." },
    { code: "Passenger_Loyalty", name: "Tổng đài tích điểm dặm bay và ưu đãi hội viên xe khách", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Core_Ticketing", reason: "Hội viên tích điểm thưởng dựa trên quãng sạc vé từ core vé chính." }
  ],
  8: [
    { code: "SIS_Core", name: "Hệ thống thông tin quản lý hồ sơ học sinh/sinh viên (SIS)", group: "Quản lý vận hành" },
    { code: "LMS_Education", name: "Nền tảng quản lý khóa học và bài viết khoa học (LMS)", group: "Quản lý vận hành", depends_on_code: "SIS_Core", reason: "Tài khoản học trực tuyến phân quyền dựa trên danh sách lớp đăng ký tại SIS." },
    { code: "Virtual_Class_Edu", name: "Công cụ dạy trực tuyến tích hợp ghi hình bài giảng", group: "Quản lý vận hành", depends_on_code: "LMS_Education", reason: "Phòng Zoom học trực tuyến được mở link trực tiếp bên trong giao diện khóa học LMS." },
    { code: "School_ERP_Edu", name: "Hệ quản trị tài chính, học bổng và thu học phí", group: "Quản trị điều hành", depends_on_code: "SIS_Core", reason: "Học phí tính toán tự động dựa trên thông tin chính sách miễn giảm tại SIS." },
    { code: "Parents_App", name: "Ứng dụng cổng thông tin liên lạc đa phương tiện cho phụ huynh", group: "Quản trị điều hành", depends_on_code: "SIS_Core", reason: "Phụ huynh tra cứu bảng điểm và nhận xét giáo viên đồng bộ từ SIS gốc." },
    { code: "Admission_CRM", name: "Nền tảng tối ưu tuyển sinh và theo dõi phễu học viên tiềm năng", group: "Marketing / Bán hàng / Phân tích" },
    { code: "Edu_BI_Analytics", name: "Hệ thống phân tích chất lượng thi cử và tỷ lệ tốt nghiệp học tập", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Admission_CRM", reason: "Phân tích dự báo số lượng học sinh niên khóa mới cần thông tin phễu tiếp thị từ CRM." }
  ],
  9: [
    { code: "PMS_Core", name: "Hệ thống quản lý đặt phòng, lưu trú cốt lõi (PMS)", group: "Quản lý vận hành" },
    { code: "Channel_Manager", name: "Hệ thống đồng bộ công suất phòng lên đa kênh OTA (Agoda...)", group: "Quản lý vận hành", depends_on_code: "PMS_Core", reason: "Tránh tình trạng Overbooking bằng cách đồng bộ sức chứa trống tức thời từ PMS." },
    { code: "Smart_Door_Lock", name: "Giải pháp khóa cửa thông minh tự cấp mã pin thông qua API", group: "Quản lý vận hành", depends_on_code: "PMS_Core", reason: "Khóa điện tử chỉ cấp mã sau khi phòng được chuyển trạng thái 'Đã check-in' trên PMS." },
    { code: "Restaurant_POS", name: "Màn hình POS quản lý quầy bar, nhà hàng thanh toán nợ phòng", group: "Quản lý vận hành", depends_on_code: "PMS_Core", reason: "Hóa đơn ăn uống tại nhà hàng khách sạn của khách được ghi nợ trực tiếp vào tài khoản phòng lưu tại PMS." },
    { code: "ERP_Hospitality", name: "Quản lý chuỗi cung ứng mua hàng bếp và kế toán tổng hợp", group: "Quản trị điều hành", depends_on_code: "PMS_Core", reason: "Doanh thu phòng tích hợp tự động với hệ kế toán tổng hợp ERP hàng ngày." },
    { code: "CRM_Hospitality", name: "Hệ thống chăm sóc khách hàng và tiếp thị tự động Email/ZNS", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "PMS_Core", reason: "Email chăm sóc gửi tự động dựa theo lịch sử đăng ký của PMS." },
    { code: "Guest_Feedback", name: "Giải pháp thu thập khảo sát số hóa ý kiến du khách tại phòng", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "CRM_Hospitality", reason: "Tổng hợp điểm khảo sát trải nghiệm dịch vụ vào thẳng hồ sơ khách VIP tại CRM." }
  ],
  10: [
    { code: "Property_CRM", name: "Hệ quản trị quan hệ khách hàng và quản lý giỏ hàng bất động sản", group: "Quản trị điều hành" },
    { code: "VR_Showroom", name: "Sa bàn ảo giới thiệu nhà mẫu quy hoạch 3D/VR trực tuyến", group: "Quản lý vận hành", depends_on_code: "Property_CRM", reason: "Sa bàn ảo hiển thị chính xác căn nào đã bán hoặc còn trống dựa trên giỏ hàng CRM." },
    { code: "Agent_App", name: "Ứng dụng cộng tác viên và môi giới đăng ký đặt cọc nhanh", group: "Quản lý vận hành", depends_on_code: "Property_CRM", reason: "Môi giới khóa căn giữ chỗ trực tiếp trên dữ liệu bảng hàng thời gian thực của CRM." },
    { code: "Property_Billing", name: "Hệ thống quản lý dịch vụ, tiền nước và hóa đơn đô thị cao cấp", group: "Quản lý vận hành" },
    { code: "E_Contract_RE", name: "Giải pháp ký số hợp đồng mua bán, đặt cọc pháp lý từ xa", group: "Quản trị điều hành", depends_on_code: "Property_CRM", reason: "Thông tin phụ lục hợp đồng trích xuất trực tiếp từ hồ sơ căn hộ đã chốt trên CRM." },
    { code: "RE_Marketing_Automation", name: "Hệ tiếp thị tự động nuôi dưỡng tệp khách hàng đầu tư", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Property_CRM", reason: "Chiến dịch gửi ưu đãi căn hộ mới tự động chạy dựa trên bộ lọc hồ sơ chăm sóc của CRM." },
    { code: "RE_BI_Analytics", name: "Hệ dashboard phân tích tỷ lệ chốt và dự toán dòng tiền trả góp", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Property_CRM", reason: "Dashboard phân tích năng lực đại lý dựa trên số liệu giao dịch chuyển nhượng of CRM." }
  ],
  11: [
    { code: "GSP_Warehouse", name: "Hệ thống quản lý kho dược phẩm đạt chuẩn GSP thực phẩm", group: "Quản lý vận hành" },
    { code: "Drug_Traceability", name: "Cổng truy xuất, xác thực nguồn gốc thuốc và hóa chất", group: "Quản lý vận hành", depends_on_code: "GSP_Warehouse", reason: "Xác định mã lô và hạn dùng gốc từ dữ liệu nhập kho chuẩn GSP." },
    { code: "POS_Pharmacy", name: "Phần mềm quầy thuốc liên thông dữ liệu Dược quốc gia", group: "Quản lý vận hành", depends_on_code: "GSP_Warehouse", reason: "Bán lẻ thuốc tự động trừ kho dự trữ phụ thuộc vào quản lý kho GSP." },
    { code: "DMS_Pharmacy", name: "Hệ thống phân phối dược phẩm và thị trường trình dược viên (DMS)", group: "Quản trị điều hành", depends_on_code: "GSP_Warehouse", reason: "Đơn cấp sỉ cho trình dược viên bốc dỡ căn cứ theo lượng thực tế tồn GSP." },
    { code: "Compliance_QC", name: "Số hóa quy trình kiểm duyệt chất lượng mẻ thuốc sản xuất (QC)", group: "Quản trị điều hành" },
    { code: "Med_CRM", name: "Hệ quản trị thông tin bác sĩ, đối tác nhà thuốc giới thiệu", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "DMS_Pharmacy", reason: "Hồ sơ nhà thuốc ưu tiên chăm sóc phân vùng dựa vào dữ liệu đại lý tuyển DMS." },
    { code: "Pharma_BI", name: "Báo cáo thông minh phân tích thời hạn sử dụng cận date và tồn kho tối ưu", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "GSP_Warehouse", reason: "Báo cáo cảnh báo hạn dùng khai thác sơ đồ kho mẻ sấy từ hệ GSP." }
  ],
  12: [
    { code: "E_Invoice_Manager", name: "Hệ thống quản lý hóa đơn chứng từ điện tử cho nhiều công ty", group: "Quản trị điều hành" },
    { code: "Accounting_Core", name: "Phần mềm nghiệp vụ kế toán thuế chuyên sâu kết xuất báo cáo nhanh", group: "Quản trị điều hành", depends_on_code: "E_Invoice_Manager", reason: "Kế toán tổng hợp số liệu trực tiếp từ hóa đơn điện tử đầu ra/vào đã quản lý." },
    { code: "Doc_OCR", name: "Công cụ tự động nhận duyệt hóa đơn bằng công nghệ AI OCR", group: "Quản lý vận hành", depends_on_code: "E_Invoice_Manager", reason: "OCR bóc tách chữ từ ảnh chụp chứng từ để đẩy nhanh vào hệ lưu trữ hóa đơn gốc." },
    { code: "Tax_Filing_Sync", name: "Cổng tích hợp trực tiếp nộp tờ khai và quyết toán hải quan", group: "Quản trị điều hành", depends_on_code: "Accounting_Core", reason: "Trích xuất sổ cái kế toán tự động gửi về hệ thống kê khai hoàn thuế." },
    { code: "Customer_Contract", name: "Phần mềm theo dõi tiến độ hợp đồng ủy thác kế toán và KPI", group: "Quản lý vận hành" },
    { code: "Client_Portal", name: "Cổng tra cứu hồ sơ và lưu giữ chứng từ tài chính bàn giao cho khách", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Accounting_Core", reason: "Gửi báo cáo cân đối phát sinh đã hoàn thiện lên cổng thông tin cho khách duyệt." },
    { code: "Accounting_BI", name: "Hệ phân tích chi phí thuế thông số dự toán dòng tiền doanh nghiệp", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Accounting_Core", reason: "Phân tích cấu trúc chi phí dựa trên dữ liệu báo cáo hạch toán." }
  ],
  13: [
    { code: "E_Menu_Order", name: "Thực đơn điện tử và giải pháp tự gọi món QR tại bàn", group: "Quản lý vận hành" },
    { code: "Chef_KDS", name: "Hệ thống hiển thị nhà bếp thông minh (Kitchen Display System)", group: "Quản lý vận hành", depends_on_code: "E_Menu_Order", reason: "Bếp nhận lệnh chế biến chính xác tức thì sau khi khách chọn gọi món trên e-Menu." },
    { code: "FB_Inventory", name: "Quản lý kiểm kho chi tiết định lượng nguyên liệu và hao hụt", group: "Quản lý vận hành", depends_on_code: "E_Menu_Order", reason: "Trừ kho nguyên liệu trực tiếp theo tỷ lệ cấu thành món của đơn hàng phát sinh." },
    { code: "Deliver_Integration", name: "Tích hợp đặt dịch vụ giao đồ ăn trực tiếp (GrabFood, ShopeeFood...)", group: "Quản lý vận hành", depends_on_code: "E_Menu_Order", reason: "Đồng bộ thực đơn và tình hình hết món hiện tại lên siêu ứng dụng ngoài." },
    { code: "Multi_POS_Central", name: "Hệ thống quản lý chuỗi điểm bán POS tập trung toàn chuỗi", group: "Quản trị điều hành", depends_on_code: "FB_Inventory", reason: "Đối soát định lượng kho tập trung tại trung tâm chuỗi." },
    { code: "Loyalty_FB", name: "Ứng dụng thẻ hội viên tích điểm voucher F&B cá nhân hóa", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Multi_POS_Central", reason: "Hệ thống thẻ VIP cộng điểm kiểm tra thông tin giao dịch qua hóa đơn POS tổng." },
    { code: "AI_Demand_FB", name: "Giải pháp phân tích nhu cầu và dự bão nguyên vật liệu bếp bằng AI", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "FB_Inventory", reason: "Dự báo mua rau thịt cần lấy dữ liệu hao hụt thực tế tại lịch sử kiểm kho món." }
  ],
  14: [
    { code: "Tapping_Tracker", name: "Ứng dụng quản lý sản lượng mủ cạo và giao nhận nông trường", group: "Quản lý vận hành" },
    { code: "Scale_Integrate_Rubber", name: "Đồng bộ kết nối tự động trạm cân mủ cao su lỏng tươi", group: "Quản lý vận hành", depends_on_code: "Tapping_Tracker", reason: "Cân điện tử gán số Kg thực tế cho mã công nhân nộp mủ đã khai báo." },
    { code: "Factory_IoT_Rubber", name: "Cảm biến giám sát thông số nhiệt lượng lò sấy cao su xuất khẩu", group: "Quản lý vận hành" },
    { code: "Lab_QC_Rubber", name: "Số hóa quản lý kiểm định chỉ số cơ lý và mẫu thử xuất xưởng", group: "Quản trị điều hành", depends_on_code: "Factory_IoT_Rubber", reason: "Kiểm định thông số nứt rách phụ thuộc trực tiếp vào hồ sơ nhiệt độ sấy IoT." },
    { code: "ERP_Rubber", name: "Phần mềm quản trị sản xuất hạch toán chi phí công nhân cạo mủ", group: "Quản trị điều hành", depends_on_code: "Tapping_Tracker", reason: "Tính toán bảng lương sản phẩm căn cứ theo sản lượng cạo thực tế ghi nhận of nông trường." },
    { code: "Global_Trade_Rubber", name: "Hệ quản lý xuất khẩu cao su mác đóng container vận tải quốc tế", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "ERP_Rubber", reason: "Quản lý CO/CQ phục vụ trực tiếp thủ tục thông quan container mác xuất khẩu." },
    { code: "Rubber_BI", name: "Báo cáo phân tích biểu đồ năng suất dòng mủ cao su tự nhiên", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Tapping_Tracker", reason: "Biểu đồ năng suất phân bổ đất đai cần dựa vào dữ liệu sản lượng thu hoạch lịch sử." }
  ],
  15: [
    { code: "WMS_Core", name: "Hệ thống phần mềm quản lý kho hàng chuyên sâu (WMS)", group: "Quản lý vận hành" },
    { code: "TMS_Optimization", name: "Phần mềm lập kế hoạch và tối ưu hóa tuyến đường xe (TMS)", group: "Quản lý vận hành", depends_on_code: "WMS_Core", reason: "Hệ thống xếp xe lên hàng cần biết trước thông số tải, thể tích kiện xuất từ kho WMS." },
    { code: "Last_Mile_App", name: "Ứng dụng di động theo dõi giao nhận chặng cuối của tài xế", group: "Quản lý vận hành", depends_on_code: "TMS_Optimization", reason: "Shipper nhận lịch trình và điểm dừng tối ưu được tính trực tiếp từ lõi TMS." },
    { code: "E_Forwarding_Doc", name: "Phần mềm số hóa chứng từ vận đơn và thủ tục hải quan điện tử", group: "Quản trị điều hành" },
    { code: "Billing_Logistics", name: "Hệ thống tự động tính cước vận tải lưu bãi đa tiền tệ", group: "Quản trị điều hành", depends_on_code: "WMS_Core", reason: "Phiếu thu lưu bãi căn cứ sát sao vào thời lượng nằm kho lưu trữ ghi tại WMS." },
    { code: "Tracking_Portal", name: "Cổng thông tin tra cứu lộ trình bưu phẩm cho khách hàng trực tuyến", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "TMS_Optimization", reason: "Lộ trình hành trình hiển thị cho chủ hàng dựa trên trục tọa độ đo thực tế ở TMS." },
    { code: "Logistics_BI", name: "Dashboard thông tin đo lường chi phí nhiên liệu vỏ xe và tải trọng", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "TMS_Optimization", reason: "Đo lường hao phí xăng xe dẫm theo lộ trình chạy định của TMS." }
  ],
  16: [
    { code: "IoT_Farming", name: "Cảm biến đất đai, kiểm soát tưới tiêu nhà màng thông minh", group: "Quản lý vận hành" },
    { code: "Farm_Logs", name: "Phần mềm số tự động ghi nhật ký điện tử quy trình canh tác nông nghiệp", group: "Quản lý vận hành", depends_on_code: "IoT_Farming", reason: "Nhật ký đồng ruộng lấy thông số tự động từ các trạm tưới IoT." },
    { code: "Traceability_QR", name: "Tem QR truy xuất nhật ký tăng trưởng cây trồng đạt chuẩn xuất khẩu", group: "Quản lý vận hành", depends_on_code: "Farm_Logs", reason: "QR code xuất ra để quét chứa toàn bộ nhật trình sản xuất, phun bón lưu ở Farm_Logs." },
    { code: "Drone_App", name: "Ứng dụng điều phối bay phun thuốc bảo vệ thực vật không người lái", group: "Quản lý vận hành" },
    { code: "Coop_ERP", name: "Hệ thống quản lý cung ứng vật tư, hợp tác xã phân bón cơ bản", group: "Quản trị điều hành", depends_on_code: "Farm_Logs", reason: "Hạch toán phân bổ chi phí chuẩn bị hạt giống phân bón lấy từ mẻ gieo ở Farm_Logs." },
    { code: "Agri_Market", name: "Nền tảng mở cổng thương mại liên kết vựa thu mua nông sản nhanh", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Traceability_QR", reason: "Hàng nông sản đưa lên sàn quốc tế cần chứng minh xong VietGAP từ QR truy xuất." },
    { code: "Agri_BI", name: "Dashboard phân tích ước toán sản lượng và cảnh báo rủi ro thiên tai sâu bệnh", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "IoT_Farming", reason: "Ước lượng tỷ lệ nở hoa kết quả cần dữ liệu độ ẩm tưới tiêu dồn về từ cảm biến." }
  ],
  17: [
    { code: "PLC_Sensors_Plastic", name: "Kết nối thu thập tín hiệu máy ép, thổi nhựa bằng PLC/IoT", group: "Quản lý vận hành" },
    { code: "MES_Plastics", name: "Hệ điều hành thực thi sản xuất xưởng ép nhựa (MES)", group: "Quản lý vận hành", depends_on_code: "PLC_Sensors_Plastic", reason: "MES đếm số nhát dập sấy thực tế từ bộ gõ tín hiệu PLC." },
    { code: "Molding_Life_Cycle", name: "Hệ thống tự động đếm vòng dập bảo dưỡng chất lượng khuôn nhựa", group: "Quản lý vận hành", depends_on_code: "MES_Plastics", reason: "Đếm lần dập để bảo dưỡng khuôn căn cứ theo sản lượng chạy máy thực tế ở MES." },
    { code: "Recipe_Manager", name: "Phần mềm quản lý tỷ lệ trộn màu hạt nhựa gốc tái sinh", group: "Quản trị điều hành", depends_on_code: "MES_Plastics", reason: "Trộn tỷ lệ màu tự động đổi dòng sản phẩm theo lệnh sản xuất truyền xuống từ MES." },
    { code: "ERP_Plastics", name: "Quản trị tài chính mua nguyên liệu nhựa nguyên sinh hạch toán m2", group: "Quản trị điều hành", depends_on_code: "MES_Plastics", reason: "Kế toán hạch toán tiêu hao hạt nhựa theo khối lượng thực tế dập ở MES." },
    { code: "Quality_QC", name: "Số hóa biên bản kiểm nghiệm chất lượng nhựa lỗi màng và dập bọt", group: "Quản trị điều hành" },
    { code: "Plastics_BI", name: "Hệ thống dashboard thống toán tỷ lệ phế liệu và điện năng lò ép", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "MES_Plastics", reason: "Báo cáo năng suất lò dập vẽ từ số liệu nhát dập của MES." }
  ],
  18: [
    { code: "RFID_Cutting", name: "Hệ thống gắn chip RFID theo dõi bó vải tại chuyền cắt mẫu", group: "Quản lý vận hành" },
    { code: "MES_Sewing", name: "Hệ quản lý điều phối may mặc theo năng lực chuyền may (MES)", group: "Quản lý vận hành", depends_on_code: "RFID_Cutting", reason: "Chuyền may xác nhận rổ bán thành phẩm bằng đầu đọc thẻ quét chip RFID vải cắt xong." },
    { code: "CAD_Design", name: "Phần mềm giác sơ đồ cắt rập thời trang chuyên nghiệp 2D/3D", group: "Quản lý vận hành" },
    { code: "Defect_Sensor_AI", name: "Camera AI rà quét lỗi rách mặt vải dệt sợi tự động", group: "Quản lý vận hành", depends_on_code: "MES_Sewing", reason: "Rà lỗi sợi dệt trực tiếp bám sau chuỗi máy dệt chuyền MES." },
    { code: "PLM_Apparel", name: "Phần mềm quản lý vòng đời mẫu thời trang may mặc xuất khẩu", group: "Quản trị điều hành", depends_on_code: "CAD_Design", reason: "Thiết kế thời trang PLM lấy bản vẽ mẫu rập mộc từ CAD để sản xuất thử." },
    { code: "ERP_Garment", name: "Quản trị nguyên vật liệu khuy khóa nhãn chỉ phụ hạch toán BOM", group: "Quản trị điều hành", depends_on_code: "MES_Sewing", reason: "Tính toán tiêu hao chỉ, nhãn thực tế khớp với tốc độ hoàn thành tại chuyền may MES (để hạch toán giá sản phẩm)." },
    { code: "Retail_Integration", name: "Cung cấp liên kết kho phân phối nhanh đến chuỗi cửa hàng bán lẻ", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "ERP_Garment", reason: "Lập kế hoạch phân phối hàng dệt may tự động dựa vào tiến độ xuất sỉ tính ở ERP." }
  ],
  19: [
    { code: "Dispenser_Monitor", name: "Hệ thống kết nối ghi chỉ số điện tử từ cò bơm xăng tự động", group: "Quản lý vận hành" },
    { code: "ATG_Tank_Gauge", name: "Giải pháp bồn chứa tự động đo nhiệt độ mực dung tích (ATG)", group: "Quản lý vận hành", depends_on_code: "Dispenser_Monitor", reason: "Đối soát chênh lệch mức bồn ngầm sụt đi so với số lượng xăng thực tế đã bơm qua cò xe." },
    { code: "POS_Station", name: "Hệ thống bán lẻ xăng cột bơm kết nối xuất hóa đơn điện tử từng lần bơm", group: "Quản lý vận hành", depends_on_code: "Dispenser_Monitor", reason: "In hóa đơn tự động lấy chính xác số cột, loại xăng và số tiền từ cò bơm truyền về." },
    { code: "Fleet_Card", name: "Giải pháp thẻ phát hành hạn mức nạp dầu cho lái xe doanh nghiệp", group: "Quản trị điều hành", depends_on_code: "POS_Station", reason: "Quet thẻ trừ tiền nạp trực tiếp kết nối với hóa đơn hiển thị tại POS trạm." },
    { code: "DMS_Gas_Petrol", name: "Phần mềm điều vận xe bồn trung chuyển xăng dầu toàn tuyến", group: "Quản trị điều hành", depends_on_code: "ATG_Tank_Gauge", reason: "Xe bồn được điều đi cấp thêm nhiên liệu khi ATG trạm cảnh báo mực tháp đổ bể chạm trần tối thiểu." },
    { code: "Loyalty_Petrol", name: "Ứng dung quà tặng tích điểm mua sắm xăng dầu người tiêu dùng lẻ", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "POS_Station", reason: "Tích điểm tự động dựa trên hóa đơn checkout tại POS cột bơm sỉ." },
    { code: "Petrol_BI", name: "Báo cáo thống kê phân tích hao hụt nhiệt độ bồn trạm", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "ATG_Tank_Gauge", reason: "Dashboard báo cáo hao hụt tự bay hơi phân tích nhiệt độ lấy từ số liệu ATG bồn." }
  ],
  20: [
    { code: "Serial_Tracking", name: "Hệ thống quản lý định danh thiết bị bằng tem nhãn Serial/QR chính xác", group: "Quản lý vận hành" },
    { code: "Calibration_Scheduler", name: "Phần mềm lập kế hoạch bảo trì hiệu chuẩn thiết bị y khoa tự động", group: "Quản lý vận hành", depends_on_code: "Serial_Tracking", reason: "Kế hoạch hiệu chuẩn được gán chính xác theo vòng đời bảo dưỡng của từng số Serial máy cụ thể." },
    { code: "Hospital_Helpdesk", name: "Cổng tiếp nhận yêu cầu báo lỗi thiết bị kỹ thuật từ các khoa viện", group: "Quản lý vận hành", depends_on_code: "Serial_Tracking", reason: "Bệnh viện báo lỗi máy bằng cách quét QR/Nhập Serial để tra cứu hồ sơ kỹ thuật trong hệ gốc." },
    { code: "Inventory_Sterilize", name: "Hệ quản lý kho thanh trùng và vật tư tiêu hao y tế", group: "Quản lý vận hành" },
    { code: "ERP_Med_Device", name: "Quản trị nhập khẩu thiết bị, theo dõi công nợ gói thầu dự án", group: "Quản trị điều hành", depends_on_code: "Serial_Tracking", reason: "Hồ sơ tài sản kế toán khấu hao máy móc chi tiết đồng bộ dựa theo mã định danh Serial." },
    { code: "CRM_Hospital_Care", name: "Hệ thống hỗ trợ chăm sóc kỹ sư bảo hành chăm bệnh viện sau thầu", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Hospital_Helpdesk", reason: "Kỹ sư đi bảo trì cập nhật tiến độ xử lý sửa chữa trực tiếp lên sự vụ phản hồi ở Helpdesk." },
    { code: "Med_BI_Analytics", name: "Hệ thống biểu đồ đo lường tần suất hỏng hóc thiết bị và ước tính chi phí phụ tùng", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Serial_Tracking", reason: "Đo lường tỉ suất hỏng dựa trên lịch sử máy gõ thầu Serial." }
  ],
  21: [
    { code: "CCTV_AI_Mining", name: "Camera AI nhận dạng biển số kiểm soát xe ra vào khu mỏ", group: "Quản lý vận hành" },
    { code: "Scale_Mining", name: "Kết nối tự động hóa trạm cân xe tải quặng thô mỏ địa chất", group: "Quản lý vận hành", depends_on_code: "CCTV_AI_Mining", reason: "Mã lệnh cân chỉ kích hoạt ghi nhận dữ liệu sau khi camera AI chụp và xác thực đúng biển số xe bốc xếp." },
    { code: "GPS_Mining_Fleet", name: "Định vị GPS và biểu đồ giám sát xe ben tự đổ xúc đất quặng", group: "Quản lý vận hành", depends_on_code: "Scale_Mining", reason: "Xác định xe đi đúng hành trình vận chuyển nội bộ hay đổ quặng sang bãi cân khác." },
    { code: "Environment_Sensor_Mining", name: "Trạm cảm biến quan trắc nồng độ khí hầm lò sập mỏ", group: "Quản lý vận hành" },
    { code: "ERP_Mining", name: "Hệ thống quản lý phiếu xúc, định mức mìn nổ hạch toán ca máy dạt", group: "Quản trị điều hành", depends_on_code: "GPS_Mining_Fleet", reason: "Tính toán ca máy dạt dầu xăng của tài xế xe tải dọn lò dựa trên lộ trình km vẽ bên GPS." },
    { code: "Mining_BI", name: "Dashboard biểu đồ thống kê sản lượng quặng khai thác thực tế", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Scale_Mining", reason: "Thống kê sản lượng cân hàng ngày lấy trực tiếp từ cổng cân mỏ." }
  ],
  22: [
    { code: "Pond_Water_IoT", name: "Trạm cảm biến IoT đo độ mặn, pH, Oxy trong ao nuôi tôm cá", group: "Quản lý vận hành" },
    { code: "Feeding_Automate", name: "Hệ thống phun thức ăn thủy sản tự động điều áp theo buổi", group: "Quản lý vận hành", depends_on_code: "Pond_Water_IoT", reason: "Máy cho tôm ăn tự động ngắt nếu cảm biến IoT báo nồng độ Oxy giảm sâu dưới mức an toàn." },
    { code: "Aquaculture_Logs", name: "Sổ nhật ký điện tử ghi nhận chăm nuôi tôm cá nuôi thương phẩm", group: "Quản lý vận hành", depends_on_code: "Pond_Water_IoT", reason: "Nhật ký đồng ao tự sướng ghi tự động chỉ số độ kiềm từ thiết bị IoT truyền về đầu ngày." },
    { code: "Cold_Chain_Tracking", name: "Hệ thống định vị cảm biến nhiệt độ container lạnh xuất khẩu", group: "Quản lý vận hành" },
    { code: "ERP_Seafood", name: "Phần mềm quản trị chi phí thức ăn giống xưởng chế biến phi lê tôm mẻ", group: "Quản trị điều hành", depends_on_code: "Aquaculture_Logs", reason: "Tính toán giá trị tài sản sinh học tôm cá dồn mẻ căn cứ theo nhật ký FCR thức ăn chép tại ao." },
    { code: "Trace_QR_Seafood", name: "QR xuất xứ ao nuôi tôm cá đáp ứng kiểm định xuất khẩu chính ngạch", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Aquaculture_Logs", reason: "Khách xuất khẩu quét QR mã vạch để kiểm định vết thuốc kháng sinh ghi lưu trong nhật ký ao." },
    { code: "Seafood_BI", name: "Báo cáo thông minh phân tích tỷ lệ hao hụt thả giống ao nuôi thủy sản", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Pond_Water_IoT", reason: "Đo lường năng suất sinh hóa nước kết hợp biểu đồ sensor nước ao nuôi." }
  ],
  23: [
    { code: "Corrugator_Control", name: "Hệ thu thập tốc độ dài và kiểm soát dàn máy sóng tạo bìa carton", group: "Quản lý vận hành" },
    { code: "MES_Packaging", name: "Hệ quản lý điều hành sản xuất xưởng in cắt bế bao bì (MES)", group: "Quản lý vận hành", depends_on_code: "Corrugator_Control", reason: "Máy cắt phôi tự động thiết lập số lượng bìa mộc từ mẻ sóng đẩy xuống." },
    { code: "CAD_Box_Design", name: "Phần mềm thiết kế hình dán mẫu bao bì mộc 2D/3D chuyên sâu", group: "Quản lý vận hành" },
    { code: "Roll_Paper_Inventory", name: "Phần mềm quản lý kho cuộn giấy nặng cuộn mẹ kẹp mã vạch", group: "Quản lý vận hành", depends_on_code: "Corrugator_Control", reason: "Quét cuộn giấy đưa vào dây chuyền sấy sóng để tự giảm chiều dài cuộn tương ứng." },
    { code: "ERP_Packaging", name: "Quản lý hạch toán giá thành m2 hộp bao bì carton xuất sỉ", group: "Quản trị điều hành", depends_on_code: "MES_Packaging", reason: "Kế toán quản lý vật liệu nilon và keo bồi tính theo số lượng khay hộp chạy thực tế." },
    { code: "Inbound_QC_Packaging", name: "Hệ kiểm soát chất lượng độ bục, độ thấm hút giấy cuộn nhập kho", group: "Quản trị điều hành" },
    { code: "Packaging_BI", name: "Dashboard phân tích hao hụt biên sóng giấy bế in lõi", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "MES_Packaging", reason: "Báo cáo đo lường năng lực in ấn bù keo dựa vào nhật ký gõ bọc ghi nhận ở xưởng MES." }
  ],
  24: [
    { code: "DCS_Paper_Mach", name: "Hệ điều khiển DCS đo lường nồng độ lưu lượng nghiền bột giấy", group: "Quản lý vận hành" },
    { code: "Sensors_Moisture", name: "Hệ cảm biến hồng ngoại đo độ ẩm sấy giấy cuộn trực tuyến", group: "Quản lý vận hành", depends_on_code: "DCS_Paper_Mach", reason: "Bộ sấy giấy gia nhiệt căn chỉnh nhiệt lượng tương thích luồng bột bơm đặc từ máy nghiền DCS." },
    { code: "Roll_Tracking", name: "Định danh gắn nhãn cuộn giấy mẹ thành phẩm bọc màng", group: "Quản lý vận hành", depends_on_code: "Sensors_Moisture", reason: "Chỉ số độ mịn ẩm đo ở trạm sấy tự động lưu vào lý lịch mác cuộn giấy mẹ." },
    { code: "Waste_Water_Monitor", name: "Hệ thống tự động quan trắc nước thải hóa chất liên tục", group: "Quản lý vận hành" },
    { code: "ERP_Paper", name: "Quản trị hạch toán mẻ nấu dăm lò hơi bột hóa đầu vào", group: "Quản trị điều hành", depends_on_code: "DCS_Paper_Mach", reason: "Kế toán phân tích vật liệu phụ xút tẩy thô căn cứ lượng bột nghiền chạy qua hệ DCS." },
    { code: "Paper_BI", name: "Hệ dashboard đo lường chỉ số m3 hơi sấy giấy và tiêu hao điện năng", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "DCS_Paper_Mach", reason: "Thống kê hiệu quả sấy sấy điện cơ dựa trên m3 bột DCS." }
  ],
  25: [
    { code: "BIM_Integrated", name: "Phần mềm quản lý thiết kế 3D tích hợp mô hình BIM", group: "Quản lý vận hành" },
    { code: "BIM_5D_Costing", name: "Phần mềm bóc tách khối lượng và dự toán chi phí thi công 5D", group: "Quản lý vận hành", depends_on_code: "BIM_Integrated", reason: "Bóc tách đo đạc khối lượng bê tông cốt thép dựa vào cấu trúc 3D dựng sẵn trên mô hình BIM." },
    { code: "Construction_Log", name: "Nhật ký thi công số hóa liên thông giám sát chủ đầu tư tại hiện trường", group: "Quản lý vận hành" },
    { code: "Asset_Equipment", name: "Phần mềm quản lý vòng thuê giàn giáo thiết bị bảo hộ cẩu tháp", group: "Quản lý vận hành", depends_on_code: "Construction_Log", reason: "Bảo dưỡng cẩu tháp giàn giáo xếp lịch phụ thuộc vị trí tháo dỡ khai báo ghi bên nhật ký." },
    { code: "ERP_Construction", name: "Quản trị tài chính gói thầu hạch toán chi phí nhân công thầu phụ", group: "Quản trị điều hành", depends_on_code: "BIM_5D_Costing", reason: "Ngân sách định mức vật tư thép cát đá rót công trường lấy sát theo dự đoán dự toán của BIM 5D." },
    { code: "Bidding_Database", name: "Hệ thống quản lý thông tin đấu thầu lưu trữ hồ sơ dự án năng lực", group: "Marketing / Bán hàng / Phân tích" },
    { code: "Construction_BI", name: "Báo cáo dashboard lũy kế sản lượng hoàn thành tiến độ so cùng kế hoạch dự toán", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "Construction_Log", reason: "Dashboard lũy kế thanh toán đối sánh sản lượng hoàn thành điền bốc từ nhật ký hiện trường." }
  ]
};

export const DEFAULT_SOLUTIONS: Solution[] = [
  { code: "ERP_Core", name: "Hệ thống quản trị doanh nghiệp tổng mức ERP", group: "Quản trị điều hành" },
  { code: "Cloud_Server", name: "Máy chủ đám mây lưu trữ dữ liệu an toàn", group: "Quản lý vận hành" },
  { code: "CRM_Core", name: "Phần mềm quản lý quan hệ khách hàng (CRM)", group: "Quản trị điều hành", depends_on_code: "Cloud_Server", reason: "CRM chạy trên nền hạ tầng máy chủ đám mây." },
  { code: "E_Commerce", name: "Cửa hàng giao dịch điện tử (E-Commerce Web/App)", group: "Quản lý vận hành", depends_on_code: "Cloud_Server", reason: "E-Commerce cần máy chủ cloud để duy trì vận hành ổn định." },
  { code: "BI_System", name: "Công cụ phân tích báo cáo quản trị thông minh (BI)", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "CRM_Core", reason: "BI khai thác dữ liệu trực tiếp từ phễu khách hàng CRM." },
  { code: "Chatbot_Support", name: "Chatbot hỗ trợ giải đáp 24/7", group: "Marketing / Bán hàng / Phân tích", depends_on_code: "CRM_Core", reason: "Chatbot cần thông tin khách để hỗ trợ tối ưu." }
];

export function getSolutionsForIndustry(industryId: number): Solution[] {
  return INDUSTRY_SOLUTIONS[industryId] || DEFAULT_SOLUTIONS;
}

export const GROUP_QUESTIONS: Record<number, string[]> = {
  1: ["1.1", "1.2"],
  2: ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"],
  3: ["3.1", "3.2", "3.3", "3.4"],
  4: ["4.1", "4.2", "4.3"],
  5: ["5.1", "5.2", "5.3"],
  7: ["7.1"]
};
