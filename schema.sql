-- ==========================================
-- FILE DESIGN: schema.sql (BƯỚC 1)
-- HỆ THỐNG TỰ ĐÁNH GIÁ MỨC ĐỘ CHUYỂN ĐỔI SỐ DOANH NGHIỆP SME (SME-DX)
-- BÁM SÁT QUYẾT ĐỊNH 1567/QĐ-BKHCN
-- ==========================================

-- 1. BẢNG NGƯỜI DÙNG / DOANH NGHIỆP (users)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tax_code VARCHAR(15) UNIQUE NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    representative VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. BẢNG DANH MỤC 25 NGÀNH HẸP (industries)
CREATE TABLE IF NOT EXISTS industries (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) UNIQUE NOT NULL,
    description TEXT
);

-- 3. BẢNG GIẢI PHÁP CÔNG NGHỆ CHUYÊN NGÀNH (industry_solutions)
CREATE TABLE IF NOT EXISTS industry_solutions (
    id SERIAL PRIMARY KEY,
    industry_id INT REFERENCES industries(id) ON DELETE CASCADE,
    solution_code VARCHAR(50) NOT NULL,
    solution_name VARCHAR(255) NOT NULL,
    solution_group VARCHAR(100) NOT NULL, -- Quản lý vận hành / Quản trị điều hành / Marketing - Bán hàng - Phân tích
    UNIQUE(industry_id, solution_code)
);

-- 4. BẢNG QUAN HỆ PHỤ THUỘC CÔNGE NGHỆ (solution_dependencies)
CREATE TABLE IF NOT EXISTS solution_dependencies (
    id SERIAL PRIMARY KEY,
    industry_id INT REFERENCES industries(id) ON DELETE CASCADE,
    solution_code VARCHAR(50) NOT NULL,
    depends_on_code VARCHAR(50) NOT NULL,
    reason TEXT NULL,
    FOREIGN KEY (industry_id, solution_code) REFERENCES industry_solutions(industry_id, solution_code) ON DELETE CASCADE,
    FOREIGN KEY (industry_id, depends_on_code) REFERENCES industry_solutions(industry_id, solution_code) ON DELETE CASCADE
);

-- 5. BẢNG PHIÊN KHẢO SÁT (survey_sessions)
CREATE TABLE IF NOT EXISTS survey_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    industry_id INT NULL REFERENCES industries(id),
    current_group INT DEFAULT 1, -- Nhóm câu hỏi hiện tại (1-7)
    survey_status VARCHAR(20) DEFAULT 'IN_PROGRESS', -- IN_PROGRESS, COMPLETED
    score_g2 DECIMAL(5,2) DEFAULT 0.00, -- Mức độ thâm nhập công nghệ
    score_g3 DECIMAL(5,2) DEFAULT 0.00, -- Nhận thức chiến lược
    score_g7 DECIMAL(5,2) DEFAULT 0.00, -- Ứng dụng đặc thù ngành (Tỷ lệ G7)
    closeness_score DECIMAL(5,2) DEFAULT 0.00, -- Điểm TOPSIS chung cuộc (0-100)
    dx_level VARCHAR(20) DEFAULT 'Cấp 1: Khởi động', -- Cấp 1, Cấp 2, Cấp 3, Cấp 4, Cấp 5
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. BẢNG LƯU TRỮ CÂU TRẢ LỜI CHI TIẾT (user_responses)
CREATE TABLE IF NOT EXISTS user_responses (
    id BIGSERIAL PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES survey_sessions(id) ON DELETE CASCADE,
    question_id VARCHAR(10) NOT NULL, -- "1.1", "2.1", "7.1", vv.
    answer_value JSONB NOT NULL, -- Mảng lựa chọn ["FPT", "Google"] hoặc giá trị đơn lẻ
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(session_id, question_id)
);

-- 7. BẢNG LỊCH SỬ CHAT VỚI AGENTIC AI (chat_messages)
CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGSERIAL PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES survey_sessions(id) ON DELETE CASCADE,
    sender VARCHAR(20) NOT NULL, -- 'user' hoặc 'agent'
    message_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- THỦ TỤC PL/pgSQL TÍNH ĐIỂM QUAN HỆ PHỤ THUỘC (calculate_industry_dependency_score)
-- ==========================================
CREATE OR REPLACE FUNCTION calculate_industry_dependency_score(p_session_id UUID)
RETURNS DECIMAL(5,4) AS $$
DECLARE
    v_industry_id INT;
    v_total_solutions INT := 0;
    v_total_score DECIMAL(7,3) := 0.000;
    v_solution_rec RECORD;
    v_has_dep BOOLEAN;
    v_dep_satisfied BOOLEAN;
    v_dep_rec RECORD;
    v_answered_solutions JSONB;
BEGIN
    -- 1. Lấy thông tin ngành nghề của phiên khảo sát
    SELECT industry_id INTO v_industry_id 
    FROM survey_sessions 
    WHERE id = p_session_id;

    IF v_industry_id IS NULL THEN
        RETURN 0.0000;
    END IF;

    -- Lấy danh sách các giải pháp đã chọn (Lưu ở question_id = '7.1' hoặc '7.2' tùy cấu hình)
    SELECT answer_value INTO v_answered_solutions
    FROM user_responses
    WHERE session_id = p_session_id AND (question_id = '7.1' OR question_id = '7.2')
    LIMIT 1;

    -- Nếu chưa trả lời gì thì điểm bằng 0
    IF v_answered_solutions IS NULL OR jsonb_array_length(v_answered_solutions) = 0 THEN
        RETURN 0.0000;
    END IF;

    -- Đếm tổng số giải pháp có trong cơ sở dữ liệu của ngành này để làm mẫu số quy đổi tỉ lệ
    SELECT COUNT(*) INTO v_total_solutions 
    FROM industry_solutions 
    WHERE industry_id = v_industry_id;

    IF v_total_solutions = 0 THEN
        RETURN 0.0000;
    END IF;

    -- Duyệt qua tất cả các giải pháp của ngành hẹp
    FOR v_solution_rec IN 
        SELECT solution_code 
        FROM industry_solutions 
        WHERE industry_id = v_industry_id
    LOOP
        -- Kiểm tra xem doanh nghiệp có tích chọn giải pháp này hay không
        IF v_answered_solutions ? v_solution_rec.solution_code THEN
            
            -- Kiểm tra xem giải pháp này có phụ thuộc vào giải pháp khác không
            SELECT EXISTS (
                SELECT 1 FROM solution_dependencies 
                WHERE industry_id = v_industry_id AND solution_code = v_solution_rec.solution_code
            ) INTO v_has_dep;

            IF NOT v_has_dep THEN
                -- Giải pháp độc lập: Cộng trọn vẹn 1.0 điểm
                v_total_score := v_total_score + 1.0;
            ELSE
                -- Giải pháp có liên kết phụ thuộc. Kiểm tra xem tất cả nền tảng phụ thuộc có được chọn không
                v_dep_satisfied := TRUE;
                FOR v_dep_rec IN 
                    SELECT depends_on_code 
                    FROM solution_dependencies 
                    WHERE industry_id = v_industry_id AND solution_code = v_solution_rec.solution_code
                LOOP
                    IF NOT (v_answered_solutions ? v_dep_rec.depends_on_code) THEN
                        v_dep_satisfied := FALSE;
                    END IF;
                END LOOP;

                IF v_dep_satisfied THEN
                    -- Thỏa mãn liên kết phụ thuộc: Cộng 1.0 điểm
                    v_total_score := v_total_score + 1.0;
                ELSE
                    -- Không thỏa mãn liên kết phụ thuộc: Phạt hạ hệ số điểm của B xuống 0.5
                    v_total_score := v_total_score + 0.5;
                END IF;
            END IF;

        END IF;
    END LOOP;

    -- Tính điểm tỷ lệ G7 thuộc đoạn [0.0, 1.0]
    RETURN LEAST(1.0000, v_total_score / v_total_solutions::DECIMAL);
END;
$$ LANGUAGE plpgsql;


-- ==========================================
-- SEED DATA: 25 NGÀNH HẸP & HOẠT ĐỘNG PHỤ THUỘC TIÊU BIỂU
-- ==========================================

-- Seeding industries
INSERT INTO industries (id, name, description) VALUES
(1, 'Bán lẻ', 'Doanh nghiệp hoạt động trong lĩnh vực bán buôn, bán lẻ hàng hóa tiêu dùng'),
(2, 'Sắt thép', 'Công nghiệp sản xuất, gia công, cắt mạ và thương mại sắt thép, kim loại'),
(3, 'Du lịch, lữ hành', 'Đơn vị kinh doanh dịch vụ đặt tour, đại lý du lịch, vận chuyển du khách'),
(4, 'Ô tô – xe máy', 'Đại lý phân phối xe, phụ tùng và cung ứng dịch vụ sửa chữa bảo dưỡng xe máy, ô tô'),
(5, 'Sức khỏe, sắc đẹp', 'Cơ sở spa, thẩm mỹ viện, phòng khám nha khoa, phân phối mỹ phẩm'),
(6, 'Môi trường', 'Doanh nghiệp vệ sinh môi trường, xử lý rác thải, kiểm định chất lượng nước khí'),
(7, 'Vận tải hành khách', 'Các hợp tác xã xe khách, xe hợp đồng, vận tải tuyến cố định hoặc du lịch'),
(8, 'Giáo dục đào tạo', 'Trường tư thục, ngoại ngữ, EdTech cung cấp dịch vụ đào tạo số học trực tuyến'),
(9, 'Lưu trú, khách sạn', 'Cơ sở lưu trú, khách sạn từ 1-5 sao, homestay, resort nghỉ dưỡng'),
(10, 'Bất động sản', 'Chủ đầu tư phát triển, sàn giao dịch môi giới và quản lý vận hành bất động sản'),
(11, 'Dược phẩm', 'Doanh nghiệp sản xuất, phân phối hay bán lẻ dược phẩm và thực phẩm chức năng'),
(12, 'Dịch vụ kế toán', 'Công nghiệp dịch vụ tư vấn tài chính, báo cáo thuế và đại lý kiểm toán chuyên nghiệp'),
(13, 'Ăn uống, nhà hàng', 'Mô hình quán cafe, nhà hàng truyền thống, quán ăn nhanh và bếp trên mây F&B'),
(14, 'Cao su', 'Nhà máy chế biến mủ cao su, sản xuất găng tay và săm lốp cao su kỹ thuật'),
(15, 'Logistics', 'Công ty cung ứng chuỗi vận tải kho bãi 3PL/4PL và điều hành giao nhận'),
(16, 'Nông nghiệp', 'Các trang trại trồng trọt, cơ sở chăn nuôi, nuôi trồng thủy hải sản quy mô vừa'),
(17, 'Nhựa', 'Sản xuất hạt nhựa, bao bì nhựa màng mỏng, thổi chai và ép nhựa kỹ thuật'),
(18, 'May mặc', 'Nhà máy gia công may mặc xuất khẩu CMT hay các hãng thời trang thiết kế nội địa'),
(19, 'Gas - xăng dầu', 'Trạm bán xăng dầu lẻ, đầu mối phân phối khí hóa lỏng gas công nghiệp'),
(20, 'Thiết bị y tế', 'Đơn vị phân phối nhập khẩu và sữa chữa bảo trì trang thiết bị phòng khám, bệnh viện'),
(21, 'Khoáng sản', 'Doanh nghiệp khai thác, chế biến và vận tải khoáng sản thô luyện kim'),
(22, 'Thủy sản', 'Chế biến thủy hải sản xuất khẩu, theo dõi vùng đệm ao nuôi trồng an toàn sinh học'),
(23, 'Bao bì', 'Đơn vị thiết kế sản xuất carton giấy mỏng, bao bì nhựa phức hợp chất lượng cao'),
(24, 'Giấy', 'Sản xuất bột giấy, tái chế giấy và cung cấp thành phẩm giấy vệ sinh công nghiệp'),
(25, 'Xây dựng', 'Doanh nghiệp tư vấn thiết kế, nhà thầu xây dựng hạ tầng dân dụng công nghiệp')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;

-- Seeding SOLUTIONS & DEPENDENCIES

-- NGHÀNH 1: BÁN LẺ (Retail Solutions)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(101, 1, 'LMS_Core', 'Nền tảng học tập trực tuyến (LMS)', 'Quản lý vận hành'),
(102, 1, 'Virtual_Class', 'Phòng học ảo (Zoom, MS Teams...)', 'Quản lý vận hành'),
(103, 1, 'Mobile_LMS', 'App học tập trên di động (Mobile App)', 'Quản lý vận hành'),
(104, 1, 'Web_LMS', 'Website học trực tuyến có đăng ký khóa học', 'Quản lý vận hành'),
(105, 1, 'Auto_Grade', 'Tự động hóa chấm bài, kiểm tra, đánh giá', 'Quản lý vận hành'),
(106, 1, 'Tracking_Progress', 'Quản lý tiến độ học tập và kết quả học viên', 'Quản lý vận hành'),
(107, 1, 'Digital_Library', 'Thư viện nội dung số (vídeo, học liệu)', 'Quản lý vận hành'),
(108, 1, 'AI_Teaching', 'Công cụ giảng dạy tích hợp AI', 'Quản lý vận hành'),
(109, 1, 'Online_Test', 'Khảo thí trực tuyến kiểm tra tập trung', 'Quản lý vận hành'),
(110, 1, 'Email_Corp', 'Email doanh nghiệp đồng bộ đám mây', 'Quản trị điều hành'),
(111, 1, 'CRM_Edu', 'Hệ thống quản lý học viên (CRM/ERP)', 'Quản trị điều hành'),
(112, 1, 'Online_Payment', 'Thanh toán học phí trực tuyến', 'Quản trị điều hành'),
(113, 1, 'Auto_Scheduler', 'Hệ giảng viên phản hồi tự động theo lịch', 'Quản trị điều hành'),
(114, 1, 'Learning_Portal', 'Trang thông tin đào tạo doanh nghiệp (LXP)', 'Quản trị điều hành'),
(115, 1, 'School_ERP', 'Hệ thống quản lý trường học tổng thể', 'Quản trị điều hành'),
(116, 1, 'Chatbot_Support', 'Tự động chăm sóc học viên qua Chatbot', 'Marketing / Bán hàng / Phân tích'),
(117, 1, 'Live_Analytics', 'Công cụ đo lường hiệu quả thời gian thực', 'Marketing / Bán hàng / Phân tích'),
(118, 1, 'Education_BI', 'Hệ thống phân tích dữ liệu giáo dục tổng quan', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

-- Dependencies cho Ngành 1: Bán lẻ (Mô phỏng Phụ lục 3)
INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(1, 'LMS_Core', 'Digital_Library', 'LMS cần có thư viện nội dung số làm nguồn học liệu.'),
(1, 'Virtual_Class', 'LMS_Core', 'Phòng học ảo tích hợp để tổ chức các buổi học trực tuyến qua LMS.'),
(1, 'Mobile_LMS', 'LMS_Core', 'App mobile là cổng truy cập nhanh, đồng bộ với cơ sở dữ liệu khóa học của LMS.'),
(1, 'Web_LMS', 'LMS_Core', 'Website là giao diện để đăng ký học và truy cập các khóa học từ LMS.'),
(1, 'Auto_Grade', 'LMS_Core', 'Chấm bài thi tự động thực hiện trên hệ thống dữ liệu bài tập của LMS.'),
(1, 'Tracking_Progress', 'LMS_Core', 'Tiến độ học tập được ghi nhận tự động từ hoạt động học tập trên LMS.'),
(1, 'AI_Teaching', 'LMS_Core', 'AI giảng dạy tích hợp vào LMS để cá nhân hóa giáo trình học tập.'),
(1, 'Online_Test', 'LMS_Core', 'Khảo thí dựa trên ngân hàng đề thi được quản lý trên nền tảng LMS.'),
(1, 'CRM_Edu', 'LMS_Core', 'CRM/ERP lấy dữ liệu chuyên môn trực tiếp từ LMS để quản lý hồ sơ học viên.'),
(1, 'Online_Payment', 'Web_LMS', 'Thanh toán học phí online thực hiện tích hợp trực tiếp sau khi đăng ký khóa học trên Website.'),
(1, 'Auto_Scheduler', 'LMS_Core', 'Tự động xếp lịch phản hồi căn cứ theo khung giờ của lớp học trên LMS.'),
(1, 'Learning_Portal', 'CRM_Edu', 'Cổng LXP và chỉ số KPI đào tạo cần dữ liệu từ CRM để đo lường.'),
(1, 'Chatbot_Support', 'CRM_Edu', 'Chatbot CSKH cần dữ liệu học viên tại CRM để phản hồi cá nhân hóa.'),
(1, 'Live_Analytics', 'LMS_Core', 'Đo lường thời gian thực dựa trên nhật ký hoạt động thô từ LMS.'),
(1, 'Education_BI', 'LMS_Core', 'BI khai thác trực tiếp nhật ký hoạt động thô từ hệ LMS.')
ON CONFLICT DO NOTHING;

-- NGHÀNH 2: SẮT THÉP (Iron & Steel Solutions)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(201, 2, 'Barcode_Warehouse', 'Quản lý kho hàng bằng mã vạch', 'Quản lý vận hành'),
(202, 2, 'Website_Ordering', 'Đặt hàng qua website hoặc ứng dụng di động', 'Quản lý vận hành'),
(203, 2, 'Cashless_Payment', 'Thanh toán không dùng tiền mặt tiện ích', 'Quản lý vận hành'),
(204, 2, 'Scale_Sync', 'Kết nối tự động trạm cân và cân treo', 'Quản lý vận hành'),
(205, 2, 'Smart_Handheld', 'Sử dụng thiết bị cầm tay thông minh (Handheld)', 'Quản lý vận hành'),
(206, 2, 'Origin_Check', 'Hệ thống tra cứu, xác thực nguồn gốc thép', 'Quản lý vận hành'),
(207, 2, 'Global_SMM', 'Tham gia sàn giao dịch kim loại quốc tế (LME/SMM)', 'Quản lý vận hành'),
(208, 2, 'Email_Basic', 'Email doanh nghiệp kết nối tập trung', 'Quản trị điều hành'),
(209, 2, 'Web_Basic', 'Website giới thiệu sản phẩm doanh nghiệp', 'Quản trị điều hành'),
(210, 2, 'Accounting_Software', 'Phần mềm kế toán đồng bộ dữ liệu giao dịch', 'Quản trị điều hành'),
(211, 2, 'CRM_Steel', 'Hệ quản trị khách hàng ngành Thép (CRM)', 'Quản trị điều hành'),
(212, 2, 'Digital_Ads', 'Quảng cáo số và tiếp thị đa kênh trực tuyến', 'Marketing / Bán hàng / Phân tích'),
(213, 2, 'Web_Chatbot', 'Trợ lý ảo và Chatbot tư vấn khách hàng tự động', 'Marketing / Bán hàng / Phân tích'),
(214, 2, 'AI_Forecast', 'Dự báo kinh doanh tự động và nhu cầu thị trường', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

-- Dependencies cho Ngành 2: Sắt thép
INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(2, 'Barcode_Warehouse', 'Smart_Handheld', 'Hệ thống mã vạch cần thiết bị Handheld đầu cuối để quét mã nhập xuất.'),
(2, 'Scale_Sync', 'Barcode_Warehouse', 'Trạm cân cần đồng bộ tự động với mã thùng, bồn hàng của kho.'),
(2, 'Origin_Check', 'Barcode_Warehouse', 'Truy xuất nguồn gốc cuộn thép dựa trên tem nhãn mã vạch tại kho.'),
(2, 'Website_Ordering', 'Web_Basic', 'Đặt hàng trực tuyến là phần mở rộng chức năng của Website giới thiệu sản phẩm.'),
(2, 'Cashless_Payment', 'Website_Ordering', 'Thanh toán online kích hoạt trực tiếp dựa trên đơn đặt hàng tại Web/App.'),
(2, 'Accounting_Software', 'Website_Ordering', 'Kế toán cần dữ liệu đơn hàng tự động từ Website để tự động ghi sổ tài chính.'),
(2, 'CRM_Steel', 'Website_Ordering', 'CRM thu thập hành vi mua sắm từ lịch sử đặt hàng Web/App của khách.'),
(2, 'Digital_Ads', 'Web_Basic', 'Quảng cáo trực tuyến dẫn link trực tiếp về Website của doanh nghiệp.'),
(2, 'Web_Chatbot', 'Web_Basic', 'Chatbot hoạt động hỗ trợ khách hàng ngay trên giao diện Website.'),
(2, 'AI_Forecast', 'CRM_Steel', 'Dự báo kinh doanh bằng AI cần lấy toàn bộ dữ liệu lịch sử lịch hẹn và cơ hội kinh doanh tại CRM.')
ON CONFLICT DO NOTHING;

-- NGHÀNH 3: DU LỊCH, LỮ HÀNH (Tourism Solutions)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(301, 3, 'Online_Booking', 'Hệ thống booking đặt tour trực tuyến', 'Quản lý vận hành'),
(302, 3, 'OTA_Integration', 'Ứng dụng kết nối OTA (Online Travel Agency)', 'Quản lý vận hành'),
(303, 3, 'Itinerary_Software', 'Phần mềm quản lý lịch trình chi tiết tour', 'Quản lý vận hành'),
(304, 3, 'Electronic_Ticket', 'Hệ thống quản lý vé điện tử du lịch', 'Quản lý vận hành'),
(305, 3, 'Guide_Tool', 'Công cụ quản lý hướng dẫn viên du lịch', 'Quản lý vận hành'),
(306, 3, 'Tour_ERP', 'Phần mềm quản trị doanh nghiệp du lịch tổng thể', 'Quản trị điều hành'),
(307, 3, 'Service_Booking', 'Hệ thống quản lý đặt dịch vụ phụ trợ', 'Quản trị điều hành'),
(308, 3, 'CRM_Tourism', 'Hệ quản trị khách hàng du lịch chuyên sâu', 'Marketing / Bán hàng / Phân tích'),
(309, 3, 'Chatbot_Advisor', 'Chatbot tự động tư vấn tour', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

-- Dependencies cho Ngành 3: Du lịch, lữ hành (Phụ lục 3)
INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(3, 'OTA_Integration', 'Online_Booking', 'OTA đồng bộ hiển thị số phòng/chỗ trống từ Core Booking.'),
(3, 'Itinerary_Software', 'Online_Booking', 'Lập lịch trình dựa theo danh sách đặt chỗ của khách tại Booking chính.'),
(3, 'Electronic_Ticket', 'Itinerary_Software', 'Mã vé sinh ra khớp với lịch trình khởi hành cụ thể của tour.'),
(3, 'Guide_Tool', 'Itinerary_Software', 'Phân công hướng dẫn viên bám theo chuyến đi tại lịch trình.'),
(3, 'Tour_ERP', 'Online_Booking', 'ERP du lịch hợp nhất doanh thu và dữ liệu đặt tour thực tế từ Core Booking.'),
(3, 'Service_Booking', 'Tour_ERP', 'Đặt dịch vụ là mô-đun kết nối bên trong ERP du lịch.'),
(3, 'CRM_Tourism', 'Online_Booking', 'CRM cập nhật thói quen lưu trú và hành trình lịch sử từ hệ Booking.'),
(3, 'Chatbot_Advisor', 'Online_Booking', 'Chatbot tra cứu tình trạng phòng và tour trống trực tiếp từ Booking.')
ON CONFLICT DO NOTHING;

-- CHI TIẾT CÁC GIẢI PHÁP CÔNG NGHỆ CHUYÊN BIỆT CHO 22 NGÀNH CÒN LẠI (4 ĐẾN 25) (Phụ lục III)

-- NGÀNH 4: Ô TÔ - XE MÁY (Automotive)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(401, 4, 'DMS_Auto', 'Phần mềm quản lý nhà phân phối và đại lý (DMS)', 'Quản lý vận hành'),
(402, 4, 'Maintenance_Scheduler', 'Hệ thống đặt lịch sửa chữa, bảo dưỡng trực tuyến', 'Quản lý vận hành'),
(403, 4, 'Spare_Parts_Inventory', 'Hệ thống quản lý phụ tùng, linh kiện thông minh', 'Quản lý vận hành'),
(404, 4, 'Showroom_CRM', 'Hệ quản lý khách hàng lái thử và mua xe/phụ tùng', 'Quản trị điều hành'),
(405, 4, 'Car_Finance_Calculator', 'Công cụ tính toán tài chính & trả góp tự động', 'Quản trị điều hành'),
(406, 4, 'Auto_BI_Analytics', 'Hệ thống phân tích doanh thu dịch vụ và phụ tùng', 'Marketing / Bán hàng / Phân tích'),
(407, 4, 'Chatbot_Booking', 'Trợ lý tư vấn dòng xe và phụ tùng tự động', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(4, 'Maintenance_Scheduler', 'DMS_Auto', 'Đặt lịch hẹn cần đồng bộ trực tiếp với dữ liệu lịch trực của thợ tại DMS.'),
(4, 'Spare_Parts_Inventory', 'DMS_Auto', 'Quản lý tồn kho linh kiện phụ tùng đồng bộ với mã dòng xe và định mức kỹ thuật quy chuẩn tại DMS.'),
(4, 'Showroom_CRM', 'DMS_Auto', 'CRM lưu trữ thông tin từ khách mua xe tại DMS để thực hiện chăm sóc sau bán.'),
(4, 'Car_Finance_Calculator', 'Showroom_CRM', 'Dự toán tài chính và tiến độ trả góp liên kết trực tiếp với dữ liệu đặt cọc xe từ CRM.'),
(4, 'Auto_BI_Analytics', 'DMS_Auto', 'BI phân tích kết quả kinh doanh dựa trên lịch trình bán hàng và dịch vụ tại Core DMS.'),
(4, 'Chatbot_Booking', 'Maintenance_Scheduler', 'Chatbot kiểm tra slot sửa xe trống từ hệ thống đặt lịch tự động.')
ON CONFLICT DO NOTHING;


-- NGÀNH 5: SỨC KHỎE, SẮC ĐẸP (Health & Beauty)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(501, 5, 'Spa_Clinic_Booking', 'Hệ thống đặt lịch hẹn và sắp xếp kỹ thuật viên', 'Quản lý vận hành'),
(502, 5, 'Electronic_EMR', 'Hồ sơ bệnh án điện tử và lịch sử liệu trình chuyên nghiệp', 'Quản lý vận hành'),
(503, 5, 'Spa_POS', 'Phần mềm ERP/POS tính tiền bán gói liệu trình tại quầy', 'Quản lý vận hành'),
(504, 5, 'Commission_Calculator', 'Tự động tính lương thưởng hoa hồng cho kỹ thuật viên', 'Quản trị điều hành'),
(505, 5, 'Beauty_CRM', 'Hệ thống quản trị hội viên và chăm sóc khách hàng sau liệu trình', 'Quản trị điều hành'),
(506, 5, 'Loyalty_App', 'Ứng dụng tích điểm thành viên điện tử thông minh', 'Marketing / Bán hàng / Phân tích'),
(507, 5, 'Social_Commerce', 'Tích hợp bán sản phẩm và giữ chỗ qua mạng xã hội', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(5, 'Electronic_EMR', 'Spa_Clinic_Booking', 'Bệnh án điện tử liên kết chặt chẽ với lượt đặt hẹn chuyên sâu tại Clinic.'),
(5, 'Spa_POS', 'Spa_Clinic_Booking', 'Hóa đơn dịch vụ xuất ra dựa trên số giờ đặt của khách với kỹ thuật viên.'),
(5, 'Commission_Calculator', 'Spa_POS', 'Hệ thống tính hoa hồng dựa trên số tiền chi trả thực tế ghi nhận ở POS.'),
(5, 'Beauty_CRM', 'Spa_Clinic_Booking', 'CRM theo dõi thói quen chăm sóc sức khỏe của khách từ lịch sử đặt hẹn.'),
(5, 'Loyalty_App', 'Beauty_CRM', 'Mã ưu đãi chăm sóc thành viên được quản trị chung trên hệ CRM cốt lõi.'),
(5, 'Social_Commerce', 'Spa_Clinic_Booking', 'Chốt đơn lẻ và đăng ký suất giữ chỗ từ MXH đồng bộ thời gian thực về hệ thống quản lý lịch đặt Spa.')
ON CONFLICT DO NOTHING;


-- NGÀNH 6: MÔI TRƯỜNG (Environment)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(601, 6, 'Sensors_IoT', 'Trạm quan trắc tự động và cảm biến đo đạc chất lượng', 'Quản lý vận hành'),
(602, 6, 'Environmental_GIS', 'Bản đồ số định vị GIS quản lý mạng lưới rác thải/nguồn nước', 'Quản lý vận hành'),
(603, 6, 'Waste_Fleet_GPS', 'Hệ thống định vị GPS và điều phối xe thu gom rác chuyên dụng', 'Quản lý vận hành'),
(604, 6, 'Client_Billing', 'Phần mềm quản lý hộ dân thu phí và tính hóa đơn dịch vụ', 'Quản trị điều hành'),
(605, 6, 'Safety_Incident_App', 'Ứng dụng ghi nhận hiện trạng và báo cáo sự cố khẩn cấp', 'Quản trị điều hành'),
(606, 6, 'Environment_BI', 'Hệ phân tích biểu đồ tổng quan chất lượng phát thải môi trường', 'Marketing / Bán hàng / Phân tích'),
(607, 6, 'Feedback_Portal', 'Cổng tiếp nhận phản ảnh ô nhiễm môi trường từ người dân', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(6, 'Environmental_GIS', 'Sensors_IoT', 'Bản đồ số GIS biểu thị trực quan tọa độ và hiện trạng của các trạm cảm biến IoT cài sẵn.'),
(6, 'Waste_Fleet_GPS', 'Environmental_GIS', 'Lộ trình thu gom tối ưu của đội xe được vẽ dựa trên lớp bản đồ rác thải GIS.'),
(6, 'Safety_Incident_App', 'Waste_Fleet_GPS', 'Định vị báo cáo sự cố được đồng bộ cùng vị trí GPS thực tế của xe dọn.'),
(6, 'Environment_BI', 'Sensors_IoT', 'Hệ thống BI phân tích chỉ số xu hướng không khí dựa trên dữ liệu thô thu được từ IoT Sensors.'),
(6, 'Feedback_Portal', 'Environmental_GIS', 'Phản ánh của người dân được gán nhãn vị trí cụ thể trên bản đồ số GIS để lực lượng ứng cứu tìm kiếm.')
ON CONFLICT DO NOTHING;


-- NGÀNH 7: VẬN TẢI HÀNH KHÁCH (Passenger Transport)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(701, 7, 'Core_Ticketing', 'Hệ thống đặt vé và quản lý sơ đồ ghế trực tuyến', 'Quản lý vận hành'),
(702, 7, 'GPS_Tracking_Fleet', 'Hệ thống GPS giám sát hành trình xe di chuyển thời gian thực', 'Quản lý vận hành'),
(703, 7, 'Driver_App', 'Ứng dụng di động phân lịch trình và đón nhận khách của tài xế', 'Quản lý vận hành'),
(704, 7, 'Fuel_Management', 'Hệ thống đo lường và giám sát định mức tiêu hao nhiên liệu', 'Quản trị điều hành'),
(705, 7, 'ERP_Transport', 'Quản trị lịch trình bảo dưỡng xe và hạch toán dòng tiền tổng', 'Quản trị điều hành'),
(706, 7, 'Travel_Agency_API', 'Mổng API đồng bộ bán vé trực tiếp với các ví điện tử/OTA', 'Marketing / Bán hàng / Phân tích'),
(707, 7, 'Passenger_Loyalty', 'Tổng đài tích điểm dặm bay và ưu đãi hội viên xe khách', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(7, 'GPS_Tracking_Fleet', 'Core_Ticketing', 'Giám sát vị trí xe cần đối chiếu với số lượng khách thực tế đã bán vé trên tuyến.'),
(7, 'Driver_App', 'Core_Ticketing', 'Tài xế nhận danh sách ghế trống và điểm đón trả từ ERP đặt vé trực tuyến.'),
(7, 'Fuel_Management', 'GPS_Tracking_Fleet', 'Tính toán sai lệch dầu tiêu thụ dựa trên lộ trình GPS hành trình thực tế đi được.'),
(7, 'Travel_Agency_API', 'Core_Ticketing', 'API trung gian mở cổng kết nối thời gian thực vào lõi dữ liệu vé (Ticketing).'),
(7, 'ERP_Transport', 'Core_Ticketing', 'Quản trị bảo trì xe dựa trên lịch trình chuyển chuyến và dặm chạy từ Core.'),
(7, 'Passenger_Loyalty', 'Core_Ticketing', 'Khách tích lũy dặm ưu đãi theo lượng chi trả thực tế thanh toán tại hệ vé.')
ON CONFLICT DO NOTHING;


-- NGÀNH 8: GIÁO DỤC ĐÀO TẠO (Education)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(801, 8, 'SIS_Core', 'Hệ thống thông tin quản lý hồ sơ học sinh/sinh viên (SIS)', 'Quản lý vận hành'),
(802, 8, 'LMS_Education', 'Nền tảng quản lý khóa học và bài viết khoa học (LMS)', 'Quản lý vận hành'),
(803, 8, 'Virtual_Class_Edu', 'Công cụ dạy trực tuyến tích hợp ghi hình bài giảng', 'Quản lý vận hành'),
(804, 8, 'School_ERP_Edu', 'Hệ quản trị tài chính, học bổng và thu học phí', 'Quản trị điều hành'),
(805, 8, 'Parents_App', 'Ứng dụng cổng thông tin liên lạc đa phương tiện cho phụ huynh', 'Quản trị điều hành'),
(806, 8, 'Admission_CRM', 'Nền tảng tối ưu tuyển sinh và theo dõi phễu học viên tiềm năng', 'Marketing / Bán hàng / Phân tích'),
(807, 8, 'Edu_BI_Analytics', 'Hệ thống phân tích chất lượng thi cử và tỷ lệ tốt nghiệp học tập', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(8, 'LMS_Education', 'SIS_Core', 'Tài khoản học trực tuyến phân quyền dựa trên danh sách lớp đăng ký tại SIS.'),
(8, 'Virtual_Class_Edu', 'LMS_Education', 'Phòng Zoom học trực tuyến được mở link trực tiếp bên trong giao diện khóa học LMS.'),
(8, 'School_ERP_Edu', 'SIS_Core', 'Học phí tính toán tự động dựa trên thông tin chính sách miễn giảm tại SIS.'),
(8, 'Parents_App', 'SIS_Core', 'Phụ huynh tra cứu bảng điểm và nhận xét giáo viên đồng bộ từ SIS gốc.'),
(8, 'Edu_BI_Analytics', 'Admission_CRM', 'Phân tích dự báo số lượng học sinh niên khóa mới cần thông tin phễu tiếp thị từ CRM.')
ON CONFLICT DO NOTHING;


-- NGÀNH 9: LƯU TRÚ, KHÁCH SẠN (Hospitality)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(901, 9, 'PMS_Core', 'Hệ thống quản lý đặt phòng, lưu trú cốt lõi (PMS)', 'Quản lý vận hành'),
(902, 9, 'Channel_Manager', 'Hệ thống đồng bộ công suất phòng lên đa kênh OTA (Agoda...)', 'Quản lý vận hành'),
(903, 9, 'Smart_Door_Lock', 'Giải pháp khóa cửa thông minh tự cấp mã pin thông qua API', 'Quản lý vận hành'),
(904, 9, 'Restaurant_POS', 'Màn hình POS quản lý quầy bar, nhà hàng thanh toán nợ phòng', 'Quản lý vận hành'),
(905, 9, 'ERP_Hospitality', 'Quản lý chuỗi cung ứng mua hàng bếp và kế toán tổng hợp', 'Quản trị điều hành'),
(906, 9, 'CRM_Hospitality', 'Hệ thống chăm sóc khách hàng và tiếp thị tự động Email/ZNS', 'Marketing / Bán hàng / Phân tích'),
(907, 9, 'Guest_Feedback', 'Giải pháp thu thập khảo sát số hóa ý kiến du khách tại phòng', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(9, 'Channel_Manager', 'PMS_Core', 'Tránh tình trạng Overbooking bằng cách đồng bộ sức chứa trống tức thời từ PMS.'),
(9, 'Smart_Door_Lock', 'PMS_Core', 'Khóa điện tử chỉ cấp mã sau khi phòng được chuyển trạng thái "Đã check-in" trên PMS.'),
(9, 'Restaurant_POS', 'PMS_Core', 'Hóa đơn ăn uống tại nhà hàng khách sạn của khách được ghi nợ trực tiếp vào tài khoản phòng lưu tại PMS.'),
(9, 'ERP_Hospitality', 'PMS_Core', 'Doanh thu phòng tích hợp tự động với hệ kế toán tổng hợp ERP hàng ngày.'),
(9, 'CRM_Hospitality', 'PMS_Core', 'Email chăm sóc gửi tự động dựa theo lịch sử đăng ký của PMS.'),
(9, 'Guest_Feedback', 'CRM_Hospitality', 'Tổng hợp điểm khảo sát trải nghiệm dịch vụ vào thẳng hồ sơ khách VIP tại CRM.')
ON CONFLICT DO NOTHING;


-- NGÀNH 10: BẤT ĐỘNG SẢN (Real Estate)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1001, 10, 'Property_CRM', 'Hệ quản trị quan hệ khách hàng và quản lý giỏ hàng bất động sản', 'Quản trị điều hành'),
(1002, 10, 'VR_Showroom', 'Sa bàn ảo giới thiệu nhà mẫu quy hoạch 3D/VR trực tuyến', 'Quản lý vận hành'),
(1003, 10, 'Agent_App', 'Ứng dụng cộng tác viên và môi giới đăng ký đặt cọc nhanh', 'Quản lý vận hành'),
(1004, 10, 'Property_Billing', 'Hệ thống quản lý dịch vụ, tiền nước và hóa đơn đô thị cao cấp', 'Quản lý vận hành'),
(1005, 10, 'E_Contract_RE', 'Giải pháp ký số hợp đồng mua bán, đặt cọc pháp lý từ xa', 'Quản trị điều hành'),
(1006, 10, 'RE_Marketing_Automation', 'Hệ tiếp thị tự động nuôi dưỡng tệp khách hàng đầu tư', 'Marketing / Bán hàng / Phân tích'),
(1007, 10, 'RE_BI_Analytics', 'Hệ dashboard phân tích tỷ lệ chốt và dự toán dòng tiền trả góp', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(10, 'VR_Showroom', 'Property_CRM', 'Sa bàn ảo hiển thị chính xác căn nào đã bán hoặc còn trống dựa trên giỏ hàng CRM.'),
(10, 'Agent_App', 'Property_CRM', 'Môi giới khóa căn giữ chỗ trực tiếp trên dữ liệu bảng hàng thời gian thực của CRM.'),
(10, 'E_Contract_RE', 'Property_CRM', 'Thông tin phụ lục hợp đồng trích xuất trực tiếp từ hồ sơ căn hộ đã chốt trên CRM.'),
(10, 'RE_Marketing_Automation', 'Property_CRM', 'Chiến dịch gửi ưu đãi căn hộ mới tự động chạy dựa trên bộ lọc hồ sơ chăm sóc của CRM.'),
(10, 'RE_BI_Analytics', 'Property_CRM', 'Dashboard phân tích năng lực đại lý dựa trên số liệu giao dịch chuyển nhượng của CRM.')
ON CONFLICT DO NOTHING;


-- NGÀNH 11: DƯỢC PHẨM (Pharmaceuticals)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1101, 11, 'GSP_Warehouse', 'Hệ thống quản lý kho dược phẩm đạt chuẩn GSP thực phẩm', 'Quản lý vận hành'),
(1102, 11, 'Drug_Traceability', 'Cổng truy xuất, xác thực nguồn gốc thuốc và hóa chất', 'Quản lý vận hành'),
(1103, 11, 'POS_Pharmacy', 'Phần mềm quầy thuốc liên thông dữ liệu Dược quốc gia', 'Quản lý vận hành'),
(1104, 11, 'DMS_Pharmacy', 'Hệ thống phân phối dược phẩm và thị trường trình dược viên (DMS)', 'Quản trị điều hành'),
(1105, 11, 'Compliance_QC', 'Số hóa quy trình kiểm duyệt chất lượng mẻ thuốc sản xuất (QC)', 'Quản trị điều hành'),
(1106, 11, 'Med_CRM', 'Hệ quản trị thông tin bác sĩ, đối tác nhà thuốc giới thiệu', 'Marketing / Bán hàng / Phân tích'),
(1107, 11, 'Pharma_BI', 'Báo cáo thông minh phân tích thời hạn sử dụng cận date và tồn kho tối ưu', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(11, 'Drug_Traceability', 'GSP_Warehouse', 'Xác định mã lô và hạn dùng gốc từ dữ liệu nhập kho chuẩn GSP.'),
(11, 'POS_Pharmacy', 'GSP_Warehouse', 'Bán lẻ thuốc tự động trừ kho dự trữ phụ thuộc vào quản lý kho GSP.'),
(11, 'DMS_Pharmacy', 'GSP_Warehouse', 'Đơn cấp sỉ cho trình dược viên bốc dỡ căn cứ theo lượng thực tế tồn GSP.'),
(11, 'Med_CRM', 'DMS_Pharmacy', 'Hồ sơ nhà thuốc ưu tiên chăm sóc phân vùng dựa vào dữ liệu đại lý tuyến DMS.'),
(11, 'Pharma_BI', 'GSP_Warehouse', 'Báo cáo cảnh báo hạn dùng khai thác sơ đồ kho mẻ sấy từ hệ GSP.')
ON CONFLICT DO NOTHING;


-- NGÀNH 12: DỊCH VỤ KẾ TOÁN (Accounting Services)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1201, 12, 'E_Invoice_Manager', 'Hệ thống quản lý hóa đơn chứng từ điện tử cho nhiều công ty', 'Quản trị điều hành'),
(1202, 12, 'Accounting_Core', 'Phần mềm nghiệp vụ kế toán thuế chuyên sâu kết xuất báo cáo nhanh', 'Quản trị điều hành'),
(1203, 12, 'Doc_OCR', 'Công cụ tự động nhận duyệt hóa đơn bằng công nghệ AI OCR', 'Quản lý vận hành'),
(1204, 12, 'Tax_Filing_Sync', 'Cổng tích hợp trực tiếp nộp tờ khai và quyết toán hải quan', 'Quản trị điều hành'),
(1205, 12, 'Customer_Contract', 'Phần mềm theo dõi tiến độ hợp đồng ủy thác kế toán và KPI', 'Quản lý vận hành'),
(1206, 12, 'Client_Portal', 'Cổng tra cứu hồ sơ và lưu giữ chứng từ tài chính bàn giao cho khách', 'Marketing / Bán hàng / Phân tích'),
(1207, 12, 'Accounting_BI', 'Hệ phân tích chi phí thuế thông số dự toán dòng tiền doanh nghiệp', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(12, 'Accounting_Core', 'E_Invoice_Manager', 'Kế toán tổng hợp số liệu trực tiếp từ hóa đơn điện tử đầu ra/vào đã quản lý.'),
(12, 'Doc_OCR', 'E_Invoice_Manager', 'OCR bóc tách chữ từ ảnh chụp chứng từ để đẩy nhanh vào hệ lưu trữ hóa đơn gốc.'),
(12, 'Tax_Filing_Sync', 'Accounting_Core', 'Trích xuất sổ cái kế toán tự động gửi về hệ thống kê khai hoàn thuế.'),
(12, 'Client_Portal', 'Accounting_Core', 'Gửi báo cáo cân đối phát sinh đã hoàn thiện lên cổng thông tin cho khách duyệt.'),
(12, 'Accounting_BI', 'Accounting_Core', 'Phân tích cấu trúc chi phí dựa trên dữ liệu báo cáo hạch toán.')
ON CONFLICT DO NOTHING;


-- NGÀNH 13: ĂN UỐNG, NHÀ HÀNG (F&B)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1301, 13, 'E_Menu_Order', 'Thực đơn điện tử và giải pháp tự gọi món QR tại bàn', 'Quản lý vận hành'),
(1302, 13, 'Chef_KDS', 'Hệ thống hiển thị nhà bếp thông minh (Kitchen Display System)', 'Quản lý vận hành'),
(1303, 13, 'FB_Inventory', 'Quản lý kiểm kho chi tiết định lượng nguyên liệu và hao hụt', 'Quản lý vận hành'),
(1304, 13, 'Deliver_Integration', 'Tích hợp đặt dịch vụ giao đồ ăn trực tiếp (GrabFood, ShopeeFood...)', 'Quản lý vận hành'),
(1305, 13, 'Multi_POS_Central', 'Hệ thống quản lý chuỗi điểm bán POS tập trung toàn chuỗi', 'Quản trị điều hành'),
(1306, 13, 'Loyalty_FB', 'Ứng dụng thẻ hội viên tích điểm voucher F&B cá nhân hóa', 'Marketing / Bán hàng / Phân tích'),
(1307, 13, 'AI_Demand_FB', 'Giải pháp phân tích nhu cầu và dự bão nguyên vật liệu bếp bằng AI', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(13, 'Chef_KDS', 'E_Menu_Order', 'Bếp nhận lệnh chế biến chính xác tức thì sau khi khách chọn gọi món trên e-Menu.'),
(13, 'FB_Inventory', 'E_Menu_Order', 'Trừ kho nguyên liệu trực tiếp theo tỷ lệ cấu thành món của đơn hàng phát sinh.'),
(13, 'Deliver_Integration', 'E_Menu_Order', 'Đồng bộ thực đơn và tình hình hết món hiện tại lên siêu ứng dụng ngoài.'),
(13, 'Multi_POS_Central', 'FB_Inventory', 'Đối soát định lượng kho tập trung tại trung tâm chuỗi.'),
(13, 'Loyalty_FB', 'Multi_POS_Central', 'Hệ thống thẻ VIP cộng điểm kiểm tra thông tin giao dịch qua hóa đơn POS tổng.'),
(13, 'AI_Demand_FB', 'FB_Inventory', 'Dự báo mua rau thịt cần lấy dữ liệu hao hụt thực tế tại lịch sử kiểm kho món.')
ON CONFLICT DO NOTHING;


-- NGÀNH 14: CAO SU (Rubber)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1401, 14, 'Tapping_Tracker', 'Ứng dụng quản lý sản lượng mủ cạo và giao nhận nông trường', 'Quản lý vận hành'),
(1402, 14, 'Scale_Integrate_Rubber', 'Đồng bộ kết nối tự động trạm cân mủ cao su lỏng tươi', 'Quản lý vận hành'),
(1403, 14, 'Factory_IoT_Rubber', 'Cảm biến giám sát thông số nhiệt lượng lò sấy cao su xuất khẩu', 'Quản lý vận hành'),
(1404, 14, 'Lab_QC_Rubber', 'Số hóa quản lý kiểm định chỉ số cơ lý và mẫu thử xuất xưởng', 'Quản trị điều hành'),
(1405, 14, 'ERP_Rubber', 'Phần mềm quản trị sản xuất hạch toán chi phí công nhân cạo mủ', 'Quản trị điều hành'),
(1406, 14, 'Global_Trade_Rubber', 'Hệ quản lý xuất khẩu cao su mác đóng container vận tải quốc tế', 'Marketing / Bán hàng / Phân tích'),
(1407, 14, 'Rubber_BI', 'Báo cáo phân tích biểu đồ năng suất dòng mủ cao su tự nhiên', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(14, 'Scale_Integrate_Rubber', 'Tapping_Tracker', 'Cân điện tử gán số Kg thực tế cho mã công nhân nộp mủ đã khai báo.'),
(14, 'Lab_QC_Rubber', 'Factory_IoT_Rubber', 'Kiểm định thông số nứt rách phụ thuộc trực tiếp vào hồ sơ nhiệt độ sấy IoT.'),
(14, 'ERP_Rubber', 'Tapping_Tracker', 'Tính toán bảng lương sản phẩm căn cứ theo sản lượng cạo thực tế ghi nhận của nông trường.'),
(14, 'Global_Trade_Rubber', 'ERP_Rubber', 'Quản lý CO/CQ phục vụ trực tiếp thủ tục thông quan container mác xuất khẩu.'),
(14, 'Rubber_BI', 'Tapping_Tracker', 'Biểu đồ năng suất phân bổ đất đai cần dựa vào dữ liệu sản lượng thu hoạch lịch sử.')
ON CONFLICT DO NOTHING;


-- NGÀNH 15: LOGISTICS (Logistics)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1501, 15, 'WMS_Core', 'Hệ thống phần mềm quản lý kho hàng chuyên sâu (WMS)', 'Quản lý vận hành'),
(1502, 15, 'TMS_Optimization', 'Phần mềm lập kế hoạch và tối ưu hóa tuyến đường xe (TMS)', 'Quản lý vận hành'),
(1503, 15, 'Last_Mile_App', 'Ứng dụng di động theo dõi giao nhận chặng cuối của tài xế', 'Quản lý vận hành'),
(1504, 15, 'E_Forwarding_Doc', 'Phần mềm số hóa chứng từ vận đơn và thủ tục hải quan điện tử', 'Quản trị điều hành'),
(1505, 15, 'Billing_Logistics', 'Hệ thống tự động tính cước vận tải lưu bãi đa tiền tệ', 'Quản trị điều hành'),
(1506, 15, 'Tracking_Portal', 'Cổng thông tin tra cứu lộ trình bưu phẩm cho khách hàng trực tuyến', 'Marketing / Bán hàng / Phân tích'),
(1507, 15, 'Logistics_BI', 'Dashboard thông tin đo lường chi phí nhiên liệu vỏ xe và tải trọng', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(15, 'TMS_Optimization', 'WMS_Core', 'Hệ thống xếp xe lên hàng cần biết trước thông số tải, thể tích kiện xuất từ kho WMS.'),
(15, 'Last_Mile_App', 'TMS_Optimization', 'Shipper nhận lịch trình và điểm dừng tối ưu được tính trực tiếp từ lõi TMS.'),
(15, 'Billing_Logistics', 'WMS_Core', 'Phiếu thu lưu bãi căn cứ sát sao vào thời lượng nằm kho lưu trữ ghi tại WMS.'),
(15, 'Tracking_Portal', 'TMS_Optimization', 'Lộ trình hành trình hiển thị cho chủ hàng dựa trên trục tọa độ đo thực tế ở TMS.'),
(15, 'Logistics_BI', 'TMS_Optimization', 'Đo lường hao phí xăng xe dẫm theo lộ trình chạy định của TMS.')
ON CONFLICT DO NOTHING;


-- NGÀNH 16: NÔNG NGHIỆP (Agriculture)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1601, 16, 'IoT_Farming', 'Cảm biến đất đai, kiểm soát tưới tiêu nhà màng thông minh', 'Quản lý vận hành'),
(1602, 16, 'Farm_Logs', 'Phần mềm số tự động ghi nhật ký điện tử quy trình canh tác nông nghiệp', 'Quản lý vận hành'),
(1603, 16, 'Traceability_QR', 'Tem QR truy xuất nhật ký tăng trưởng cây trồng đạt chuẩn xuất khẩu', 'Quản lý vận hành'),
(1604, 16, 'Drone_App', 'Ứng dụng điều phối bay phun thuốc bảo vệ thực vật không người lái', 'Quản lý vận hành'),
(1605, 16, 'Coop_ERP', 'Hệ thống quản lý cung ứng vật tư, hợp tác xã phân bón cơ bản', 'Quản trị điều hành'),
(1606, 16, 'Agri_Market', 'Nền tảng mở cổng thương mại liên kết vựa thu mua nông sản nhanh', 'Marketing / Bán hàng / Phân tích'),
(1607, 16, 'Agri_BI', 'Dashboard phân tích ước toán sản lượng và cảnh báo rủi ro thiên tai sâu bệnh', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(16, 'Farm_Logs', 'IoT_Farming', 'Nhật ký đồng ruộng lấy thông số tự động từ các trạm tưới IoT.'),
(16, 'Traceability_QR', 'Farm_Logs', 'QR code xuất ra để quét chứa toàn bộ nhật trình sản xuất, phun bón lưu ở Farm_Logs.'),
(16, 'Coop_ERP', 'Farm_Logs', 'Hạch toán phân bổ chi phí chuẩn bị hạt giống phân bón lấy từ mẻ gieo ở Farm_Logs.'),
(16, 'Agri_Market', 'Traceability_QR', 'Hàng nông sản đưa lên sàn quốc tế cần chứng minh xong VietGAP từ QR truy xuất.'),
(16, 'Agri_BI', 'IoT_Farming', 'Ước lượng tỷ lệ nở hoa kết quả cần dữ liệu độ ẩm tưới tiêu dồn về từ cảm biến.')
ON CONFLICT DO NOTHING;


-- NGÀNH 17: NHỰA (Plastics)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1701, 17, 'PLC_Sensors_Plastic', 'Kết nối thu thập tín hiệu máy ép, thổi nhựa bằng PLC/IoT', 'Quản lý vận hành'),
(1702, 17, 'MES_Plastics', 'Hệ điều hành thực thi sản xuất xưởng ép nhựa (MES)', 'Quản lý vận hành'),
(1703, 17, 'Molding_Life_Cycle', 'Hệ thống tự động đếm vòng dập bảo dưỡng chất lượng khuôn nhựa', 'Quản lý vận hành'),
(1704, 17, 'Recipe_Manager', 'Phần mềm quản lý tỷ lệ trộn màu hạt nhựa gốc tái sinh', 'Quản trị điều hành'),
(1705, 17, 'ERP_Plastics', 'Quản trị tài chính mua nguyên liệu nhựa nguyên sinh hạch toán m2', 'Quản trị điều hành'),
(1706, 17, 'Quality_QC', 'Số hóa biên bản kiểm nghiệm chất lượng nhựa lỗi màng và dập bọt', 'Quản trị điều hành'),
(1707, 17, 'Plastics_BI', 'Hệ thống dashboard thống toán tỷ lệ phế liệu và điện năng lò ép', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(17, 'MES_Plastics', 'PLC_Sensors_Plastic', 'MES đếm số nhát dập sấy thực tế từ bộ gõ tín hiệu PLC.'),
(17, 'Molding_Life_Cycle', 'MES_Plastics', 'Đếm lần dập để bảo dưỡng khuôn căn cứ theo sản lượng chạy máy thực tế ở MES.'),
(17, 'Recipe_Manager', 'MES_Plastics', 'Trộn tỷ lệ màu tự động đổi dòng sản phẩm theo lệnh sản xuất truyền xuống từ MES.'),
(17, 'ERP_Plastics', 'MES_Plastics', 'Kế toán hạch toán tiêu hao hạt nhựa theo khối lượng thực tế dập ở MES.'),
(17, 'Plastics_BI', 'MES_Plastics', 'Báo cáo năng suất lò dập vẽ từ số liệu nhát dập của MES.')
ON CONFLICT DO NOTHING;


-- NGÀNH 18: MAY MẶC (Garments / Apparel)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1801, 18, 'RFID_Cutting', 'Hệ thống gắn chip RFID theo dõi bó vải tại chuyền cắt mẫu', 'Quản lý vận hành'),
(1802, 18, 'MES_Sewing', 'Hệ quản lý điều phối may mặc theo năng lực chuyền may (MES)', 'Quản lý vận hành'),
(1803, 18, 'CAD_Design', 'Phần mềm giác sơ đồ cắt rập thời trang chuyên nghiệp 2D/3D', 'Quản lý vận hành'),
(1804, 18, 'Defect_Sensor_AI', 'Camera AI rà quét lỗi rách mặt vải dệt sợi tự động', 'Quản lý vận hành'),
(1805, 18, 'PLM_Apparel', 'Phần mềm quản lý vòng đời mẫu thời trang may mặc xuất khẩu', 'Quản trị điều hành'),
(1806, 18, 'ERP_Garment', 'Quản trị nguyên vật liệu khuy khóa nhãn chỉ phụ hạch toán BOM', 'Quản trị điều hành'),
(1807, 18, 'Retail_Integration', 'Cung cấp liên kết kho phân phối nhanh đến chuỗi cửa hàng bán lẻ', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(18, 'MES_Sewing', 'RFID_Cutting', 'Chuyền may xác nhận rổ bán thành phẩm bằng đầu đọc thẻ quét chip RFID vải cắt xong.'),
(18, 'PLM_Apparel', 'CAD_Design', 'Thiết kế thời trang PLM lấy bản vẽ mẫu rập mộc từ CAD để sản xuất thử.'),
(18, 'ERP_Garment', 'MES_Sewing', 'Tính toán tiêu hao chỉ, nhãn thực tế khớp với tốc độ hoàn thành tại chuyền may MES (để hạch toán giá sản phẩm).'),
(18, 'Defect_Sensor_AI', 'MES_Sewing', 'Rà lỗi sợi dệt trực tiếp bám sau chuỗi máy dệt chuyền MES.'),
(18, 'Retail_Integration', 'ERP_Garment', 'Lập kế hoạch phân phối hàng dệt may tự động dựa vào tiến độ xuất sỉ tính ở ERP.')
ON CONFLICT DO NOTHING;


-- NGÀNH 19: GAS - XĂNG DẦU (Gas & Petrol)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(1901, 19, 'Dispenser_Monitor', 'Hệ thống kết nối ghi chỉ số điện tử từ cò bơm xăng tự động', 'Quản lý vận hành'),
(1902, 19, 'ATG_Tank_Gauge', 'Giải pháp bồn chứa tự động đo nhiệt độ mực dung tích (ATG)', 'Quản lý vận hành'),
(1903, 19, 'POS_Station', 'Hệ thống bán lẻ xăng cột bơm kết nối xuất hóa đơn điện tử từng lần bơm', 'Quản lý vận hành'),
(1904, 19, 'Fleet_Card', 'Giải pháp thẻ phát hành hạn mức nạp dầu cho lái xe doanh nghiệp', 'Quản trị điều hành'),
(1905, 19, 'DMS_Gas_Petrol', 'Phần mềm điều vận xe bồn trung chuyển xăng dầu toàn tuyến', 'Quản trị điều hành'),
(1906, 19, 'Loyalty_Petrol', 'Ứng dung quà tặng tích điểm mua sắm xăng dầu người tiêu dùng lẻ', 'Marketing / Bán hàng / Phân tích'),
(1907, 19, 'Petrol_BI', 'Báo cáo thống kê phân tích hao hụt nhiệt độ bồn trạm', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(19, 'ATG_Tank_Gauge', 'Dispenser_Monitor', 'Đối soát chênh lệch mức bồn ngầm sụt đi so với số lượng xăng thực tế đã bơm qua cò xe.'),
(19, 'POS_Station', 'Dispenser_Monitor', 'In hóa đơn tự động lấy chính xác số cột, loại xăng và số tiền từ cò bơm truyền về.'),
(19, 'Fleet_Card', 'POS_Station', 'Quẹt thẻ trừ tiền nạp trực tiếp kết nối với hóa đơn hiển thị tại POS trạm.'),
(19, 'DMS_Gas_Petrol', 'ATG_Tank_Gauge', 'Xe bồn được điều đi cấp thêm nhiên liệu khi ATG trạm cảnh báo mực tháp đổ bể chạm trần tối thiểu.'),
(19, 'Loyalty_Petrol', 'POS_Station', 'Tích điểm tự động dựa trên hóa đơn checkout tại POS cột bơm sỉ.'),
(19, 'Petrol_BI', 'ATG_Tank_Gauge', ' Dashboard báo cáo hao hụt tự bay hơi phân tích nhiệt độ lấy từ số liệu ATG bồn.')
ON CONFLICT DO NOTHING;


-- NGÀNH 20: THIẾT BI Y TẾ (Medical Equipment)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(2001, 20, 'Serial_Tracking', 'Hệ thống quản lý định danh thiết bị bằng tem nhãn Serial/QR chính xác', 'Quản lý vận hành'),
(2002, 20, 'Calibration_Scheduler', 'Phần mềm lập kế hoạch bảo trì hiệu chuẩn thiết bị y khoa tự động', 'Quản lý vận hành'),
(2003, 20, 'Hospital_Helpdesk', 'Cổng tiếp nhận yêu cầu báo lỗi thiết bị kỹ thuật từ các khoa viện', 'Quản lý vận hành'),
(2004, 20, 'Inventory_Sterilize', 'Hệ quản lý kho thanh trùng và vật tư tiêu hao y tế', 'Quản lý vận hành'),
(2005, 20, 'ERP_Med_Device', 'Quản trị nhập khẩu thiết bị, theo dõi công nợ gói thầu dự án', 'Quản trị điều hành'),
(2006, 20, 'CRM_Hospital_Care', 'Hệ thống hỗ trợ chăm sóc kỹ sư bảo hành chăm bệnh viện sau thầu', 'Marketing / Bán hàng / Phân tích'),
(2007, 20, 'Med_BI_Analytics', 'Hệ thống biểu đồ đo lường tần suất hỏng hóc thiết bị và ước tính chi phí phụ tùng', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(20, 'Calibration_Scheduler', 'Serial_Tracking', 'Kế hoạch hiệu chuẩn được gán chính xác theo vòng đời bảo dưỡng của từng số Serial máy cụ thể.'),
(20, 'Hospital_Helpdesk', 'Serial_Tracking', 'Bệnh viện báo lỗi máy bằng cách quét QR/Nhập Serial để tra cứu hồ sơ kỹ thuật trong hệ gốc.'),
(20, 'ERP_Med_Device', 'Serial_Tracking', 'Hồ sơ tài sản kế toán khấu hao máy móc chi tiết đồng bộ dựa theo mã định danh Serial.'),
(20, 'CRM_Hospital_Care', 'Hospital_Helpdesk', 'Kỹ sư đi bảo trì cập nhật tiến độ xử lý sửa chữa trực tiếp lên sự vụ phản hồi ở Helpdesk.'),
(20, 'Med_BI_Analytics', 'Serial_Tracking', 'Đo lường tỉ suất hỏng dựa trên lịch sử máy gõ thầu Serial.')
ON CONFLICT DO NOTHING;


-- NGÀNH 21: KHOÁNG SẢN (Minerals & Mining)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(2101, 21, 'CCTV_AI_Mining', 'Camera AI nhận dạng biển số kiểm soát xe ra vào khu mỏ', 'Quản lý vận hành'),
(2102, 21, 'Scale_Mining', 'Kết nối tự động hóa trạm cân xe tải quặng thô mỏ địa chất', 'Quản lý vận hành'),
(2103, 21, 'GPS_Mining_Fleet', 'Định vị GPS và biểu đồ giám sát xe ben tự đổ xúc đất quặng', 'Quản lý vận hành'),
(2104, 21, 'Environment_Sensor_Mining', 'Trạm cảm biến quan trắc nồng độ khí hầm lò sập mỏ', 'Quản lý vận hành'),
(2105, 21, 'ERP_Mining', 'Hệ thống quản lý phiếu xúc, định mức mìn nổ hạch toán ca máy dạt', 'Quản trị điều hành'),
(2106, 21, 'Mining_BI', ' Dashboard biểu đồ thống kê sản lượng quặng khai thác thực tế', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(21, 'Scale_Mining', 'CCTV_AI_Mining', 'Mã lệnh cân chỉ kích hoạt ghi nhận dữ liệu sau khi camera AI chụp và xác thực đúng biển số xe bốc xếp.'),
(21, 'GPS_Mining_Fleet', 'Scale_Mining', 'Xác định xe đi đúng hành trình vận chuyển nội bộ hay đổ quặng sang bãi cân khác.'),
(21, 'ERP_Mining', 'GPS_Mining_Fleet', 'Tính toán ca máy dạt dầu xăng của tài xế xe tải dọn lò dựa trên lộ trình km vẽ bên GPS.'),
(21, 'Mining_BI', 'Scale_Mining', 'Thống kê sản lượng cân hàng ngày lấy trực tiếp từ cổng cân mỏ.')
ON CONFLICT DO NOTHING;


-- NGÀNH 22: THỦY SẢN (Aquaculture/Fisheries)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(2201, 22, 'Pond_Water_IoT', 'Trạm cảm biến IoT đo độ mặn, pH, Oxy trong ao nuôi tôm cá', 'Quản lý vận hành'),
(2202, 22, 'Feeding_Automate', 'Hệ thống phun thức ăn thủy sản tự động điều áp theo buổi', 'Quản lý vận hành'),
(2203, 22, 'Aquaculture_Logs', 'Sổ nhật ký điện tử ghi nhận chăm nuôi tôm cá nuôi thương phẩm', 'Quản lý vận hành'),
(2204, 22, 'Cold_Chain_Tracking', 'Hệ thống định vị cảm biến nhiệt độ container lạnh xuất khẩu', 'Quản lý vận hành'),
(2205, 22, 'ERP_Seafood', 'Phần mềm quản trị chi phí thức ăn giống xưởng chế biến phi lê tôm mẻ', 'Quản trị điều hành'),
(2206, 22, 'Trace_QR_Seafood', 'QR xuất xứ ao nuôi tôm cá đáp ứng kiểm định xuất khẩu chính ngạch', 'Marketing / Bán hàng / Phân tích'),
(2207, 22, 'Seafood_BI', 'Báo cáo thông minh phân tích tỷ lệ hao hụt thả giống ao nuôi thủy sản', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(22, 'Feeding_Automate', 'Pond_Water_IoT', 'Máy cho tôm ăn tự động ngắt nếu cảm biến IoT báo nồng độ Oxy giảm sâu dưới mức an toàn.'),
(22, 'Aquaculture_Logs', 'Pond_Water_IoT', 'Nhật ký đồng ao tự sướng ghi tự động chỉ số độ kiềm từ thiết bị IoT truyền về đầu ngày.'),
(22, 'ERP_Seafood', 'Aquaculture_Logs', 'Tính toán giá trị tài sản sinh học tôm cá dồn mẻ căn cứ theo nhật ký FCR thức ăn chép tại ao.'),
(22, 'Trace_QR_Seafood', 'Aquaculture_Logs', 'Khách xuất khẩu quét QR mã vạch để kiểm định vết thuốc kháng sinh ghi lưu trong nhật ký ao.'),
(22, 'Seafood_BI', 'Pond_Water_IoT', 'Đo lường năng suất sinh hóa nước kết hợp biểu đồ sensor nước ao nuôi.')
ON CONFLICT DO NOTHING;


-- NGÀNH 23: BAO BÌ (Packaging)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(2301, 23, 'Corrugator_Control', 'Hệ thu thập tốc độ dài và kiểm soát dàn máy sóng tạo bìa carton', 'Quản lý vận hành'),
(2302, 23, 'MES_Packaging', 'Hệ quản lý điều hành sản xuất xưởng in cắt bế bao bì (MES)', 'Quản lý vận hành'),
(2303, 23, 'CAD_Box_Design', 'Phần mềm thiết kế hình dán mẫu bao bì mộc 2D/3D chuyên sâu', 'Quản lý vận hành'),
(2304, 23, 'Roll_Paper_Inventory', 'Phần mềm quản lý kho cuộn giấy nặng cuộn mẹ kẹp mã vạch', 'Quản lý vận hành'),
(2305, 23, 'ERP_Packaging', 'Quản lý hạch toán giá thành m2 hộp bao bì carton xuất sỉ', 'Quản trị điều hành'),
(2306, 23, 'Inbound_QC_Packaging', 'Hệ kiểm soát chất lượng độ bục, độ thấm hút giấy cuộn nhập kho', 'Quản trị điều hành'),
(2307, 23, 'Packaging_BI', 'Dashboard phân tích hao hụt biên sóng giấy bế in lõi', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(23, 'MES_Packaging', 'Corrugator_Control', 'Máy cắt phôi tự động thiết lập số lượng bìa mộc từ mẻ sóng đẩy xuống.'),
(23, 'ERP_Packaging', 'MES_Packaging', 'Kế toán quản lý vật liệu nilon và keo bồi tính theo số lượng khay hộp chạy thực tế.'),
(23, 'Roll_Paper_Inventory', 'Corrugator_Control', 'Quét cuộn giấy đưa vào dây chuyền sấy sóng để tự giảm chiều dài cuộn tương ứng.'),
(23, 'Packaging_BI', 'MES_Packaging', 'Báo cáo đo lường năng lực in ấn bù keo dựa vào nhật ký gõ bọc ghi nhận ở xưởng MES.')
ON CONFLICT DO NOTHING;


-- NGÀNH 24: GIẤY (Paper)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(2401, 24, 'DCS_Paper_Mach', 'Hệ điều khiển DCS đo lường nồng độ lưu lượng nghiền bột giấy', 'Quản lý vận hành'),
(2402, 24, 'Sensors_Moisture', 'Hệ cảm biến hồng ngoại đo độ ẩm sấy giấy cuộn trực tuyến', 'Quản lý vận hành'),
(2403, 24, 'Roll_Tracking', 'Định danh gắn nhãn cuộn giấy mẹ thành phẩm bọc màng', 'Quản lý vận hành'),
(2404, 24, 'Waste_Water_Monitor', 'Hệ thống tự động quan trắc nước thải hóa chất liên tục', 'Quản lý vận hành'),
(2405, 24, 'ERP_Paper', 'Quản trị hạch toán mẻ nấu dăm lò hơi bột hóa đầu vào', 'Quản trị điều hành'),
(2406, 24, 'Paper_BI', 'Hệ dashboard đo lường chỉ số m3 hơi sấy giấy và tiêu hao điện năng', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(24, 'Sensors_Moisture', 'DCS_Paper_Mach', 'Bộ sấy giấy gia nhiệt căn chỉnh nhiệt lượng tương thích luồng bột bơm đặc từ máy nghiền DCS.'),
(24, 'Roll_Tracking', 'Sensors_Moisture', 'Chỉ số độ mịn ẩm đo ở trạm sấy tự động lưu vào lý lịch mác cuộn giấy mẹ.'),
(24, 'ERP_Paper', 'DCS_Paper_Mach', 'Kế toán phân tích vật liệu phụ xút tẩy thô căn cứ lượng bột nghiền chạy qua hệ DCS.'),
(24, 'Paper_BI', 'DCS_Paper_Mach', 'Thống kê hiệu quả sấy sấy điện cơ dựa trên m3 bột DCS.')
ON CONFLICT DO NOTHING;


-- NGÀNH 25: XÂY DỰNG (Construction)
INSERT INTO industry_solutions (id, industry_id, solution_code, solution_name, solution_group) VALUES
(2501, 25, 'BIM_Integrated', 'Phần mềm quản lý thiết kế 3D tích hợp mô hình BIM', 'Quản lý vận hành'),
(2502, 25, 'BIM_5D_Costing', 'Phần mềm bóc tách khối lượng và dự toán chi phí thi công 5D', 'Quản lý vận hành'),
(2503, 25, 'Construction_Log', 'Nhật ký thi công số hóa liên thông giám sát chủ đầu tư tại hiện trường', 'Quản lý vận hành'),
(2504, 25, 'Asset_Equipment', 'Phần mềm quản lý vòng thuê giàn giáo thiết bị bảo hộ cẩu tháp', 'Quản lý vận hành'),
(2505, 25, 'ERP_Construction', 'Quản trị tài chính gói thầu hạch toán chi phí nhân công thầu phụ', 'Quản trị điều hành'),
(2506, 25, 'Bidding_Database', 'Hệ thống quản lý thông tin đấu thầu lưu trữ hồ sơ dự án năng lực', 'Marketing / Bán hàng / Phân tích'),
(2507, 25, 'Construction_BI', 'Báo cáo dashboard lũy kế sản lượng hoàn thành tiến độ so cùng kế hoạch dự toán', 'Marketing / Bán hàng / Phân tích')
ON CONFLICT (id) DO NOTHING;

INSERT INTO solution_dependencies (industry_id, solution_code, depends_on_code, reason) VALUES
(25, 'BIM_5D_Costing', 'BIM_Integrated', 'Bóc tách đo đạc khối lượng bê tông cốt thép dựa vào cấu trúc 3D dựng sẵn trên mô hình BIM.'),
(25, 'Asset_Equipment', 'Construction_Log', 'Bảo dưỡng cẩu tháp giàn giáo xếp lịch phụ thuộc vị trí tháo dỡ khai báo ghi bên nhật ký.'),
(25, 'ERP_Construction', 'BIM_5D_Costing', 'Ngân sách định mức vật tư thép cát đá rót công trường lấy sát theo dự đoán dự toán của BIM 5D.'),
(25, 'Construction_BI', 'Construction_Log', 'Dashboard lũy kế thanh toán đối sánh sản lượng hoàn thành điền bốc từ nhật ký hiện trường.')
ON CONFLICT DO NOTHING;

