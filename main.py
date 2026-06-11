# -*- coding: utf-8 -*-
"""
FILE DESIGN: main.py (BƯỚC 2)
LÕI API CHẤM ĐIỂM TOPSIS (FASTAPI / PYTHON)
HỆ THỐNG TỰ ĐÁNH GIÁ MỨC ĐỘ CHUYỂN ĐỔI SỐ DOANH NGHIỆP SME (SME-DX)
BÁM SÁT QUYẾT ĐỊNH 1567/QĐ-BKHCN
"""

import math
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Khởi tạo ứng dụng FastAPI
app = FastAPI(
    title="Hệ thống chấm điểm TOPSIS chuyển đổi số SME-DX",
    description="API tính toán điểm số đa tiêu chí bám sát quy tắc Anchored TOPSIS theo Quyết định 1567/QĐ-BKHCN",
    version="1.0.0"
)

# Cấu hình CORS để cho phép frontend gọi API dễ dàng
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# KHAI BÁO DỮ LIỆU ĐẦU VÀO & ĐẦU RA (Pydantic Models)
# ==========================================

class CompanyScoreInput(BaseModel):
    session_id: str = Field(..., description="ID phiên khảo sát duy nhất")
    g3_score: float = Field(..., ge=0.0, le=4.0, description="Điểm Nhận thức & Chiến lược G3 (Thang 0-4)")
    g2_score: float = Field(..., ge=0.0, le=4.0, description="Điểm Mức độ thâm nhập công nghệ G2 (Thang 0-4)")
    g7_score: float = Field(..., ge=0.0, le=1.0, description="Điểm tỷ lệ Ứng dụng đặc thù ngành G7 (Thang 0-1)")

class TopsisResultOutput(BaseModel):
    session_id: str
    closeness_score: float = Field(..., description="Điểm thô chung cuộc quy đổi về thang 0-100")
    dx_level: str = Field(..., description="Xếp hạng cấp độ chuyển đổi số (1-5)")
    level_description: str = Field(..., description="Mô tả ý nghĩa cấp độ chuyển đổi số")
    g3_normalized: float
    g2_normalized: float
    g7_normalized: float

# ==========================================
# LỚP GIẢI QUYẾT THUẬT TOÁN TOPSIS (Anchored Topsis Engine)
# ==========================================

class AnchoredTopsisEngine:
    def __init__(self):
        # Trọng số vĩnh viễn cấu hình mặc định: w_G3 = 0.3, w_G2 = 0.3, w_G7 = 0.4
        self.weights = [0.3, 0.3, 0.4]
        
        # Mốc neo cực âm (A-): Tệ nhất thị trường [G3=0.0, G2=0.0, G7=0.0]
        self.anchor_negative = [0.0, 0.0, 0.0]
        
        # Mốc neo cực dương (A+): Hoàn hảo tuyệt đối [G3=4.0, G2=4.0, G7=1.0]
        self.anchor_positive = [4.0, 4.0, 1.0]

    def calculate(self, g3: float, g2: float, g7: float) -> dict:
        """
        Thực hiện tính toán thuật toán TOPSIS sử dụng cơ chế neo cứng.
        Ma trận quyết định X kích thước 3x3 gồm:
        Dòng 0: Mốc neo cực âm (A-) -> [0.0, 0.0, 0.0]
        Dòng 1: Mốc neo cực dương (A+) -> [4.0, 4.0, 1.0]
        Dòng 2: Doanh nghiệp mục tiêu -> [g3, g2, g7]
        """
        # 1. Tạo ma trận quyết định X
        X = [
            self.anchor_negative,
            self.anchor_positive,
            [g3, g2, g7]
        ]
        
        num_alternatives = len(X) # = 3
        num_criteria = len(X[0])  # = 3

        # 2. Chuẩn hóa ma trận quyết định bằng phương pháp Vector (Vector Normalization)
        # r_ij = x_ij / sqrt(sum(x_kj^2))
        col_sums_sq = [0.0] * num_criteria
        for j in range(num_criteria):
            s = 0.0
            for i in range(num_alternatives):
                s += X[i][j] ** 2
            col_sums_sq[j] = math.sqrt(s) if s > 0 else 1.0

        R = [[0.0] * num_criteria for _ in range(num_alternatives)]
        for i in range(num_alternatives):
            for j in range(num_criteria):
                R[i][j] = X[i][j] / col_sums_sq[j]

        # 3. Nhân trọng số tiêu chí (Weighted Normalized Decision Matrix)
        # v_ij = w_j * r_ij
        V = [[0.0] * num_criteria for _ in range(num_alternatives)]
        for i in range(num_alternatives):
            for j in range(num_criteria):
                V[i][j] = self.weights[j] * R[i][j]

        # 4. Xác định giải pháp lý tưởng lý thuyết (vì ghim cứng cực trị, lấy trực tiếp từ dòng của mốc neo cực dương và cực âm cực trị)
        # Vì đây là các tiêu chí mang lại lợi ích (benefit criteria), dòng của anchor_positive chính là cực dương lý tưởng nhất và dòng của anchor_negative là cực âm lý thuyết.
        ideal_positive = V[1] # Dòng 1 là neo cực dương
        ideal_negative = V[0] # Dòng 0 là neo cực âm

        # 5. Tính khoảng cách Euclide của doanh nghiệp mục tiêu (Dòng 2) đến ideal_positive và ideal_negative
        target_vector = V[2] # Dòng 2 chứa điểm số doanh nghiệp mục tiêu
        
        dist_positive = 0.0
        dist_negative = 0.0
        
        for j in range(num_criteria):
            dist_positive += (target_vector[j] - ideal_positive[j]) ** 2
            dist_negative += (target_vector[j] - ideal_negative[j]) ** 2
            
        D_plus = math.sqrt(dist_positive)
        D_minus = math.sqrt(dist_negative)

        # 6. Tính trị số tương đồng tương đối (Relative Closeness Score Ci)
        # Ci = D_minus / (D_plus + D_minus)
        total_dist = D_plus + D_minus
        c_score = (D_minus / total_dist) if total_dist > 0 else 0.0
        
        # Quy đổi về thang chuẩn 0 - 100
        normalized_score = round(c_score * 100.0, 2)

        # 7. Ánh xạ 5 Cấp độ chuyển đổi số theo Phụ lục I
        # Cấp 1: 0 - 10 | Cấp 2: 10 - 30 | Cấp 3: 30 - 70 | Cấp 4: 70 - 90 | Cấp 5: 90 - 100
        if normalized_score < 10.0:
            level = "Cấp 1: Khởi động"
            desc = "Doanh nghiệp chưa áp dụng công nghệ số trong các hoạt động cốt lõi, nhận thức và sự tham gia chuyển đổi số còn ở mức ban đầu rất hạn chế."
        elif normalized_score < 30.0:
            level = "Cấp 2: Xuất phát"
            desc = "Doanh nghiệp bắt đầu thay thế các quy trình thủ công bằng việc số hóa dữ liệu cơ bản, sử dụng một vài công cụ đơn lẻ nhằm nâng cao hiệu quả công việc tác nghiệp."
        elif normalized_score < 70.0:
            level = "Cấp 3: Tăng tốc"
            desc = "Các hệ thống số được kết nối và tích hợp đồng bộ ở mức cơ bản, các quy trình tác nghiệp và vận chuyển chính bắt đầu tự động hóa một phần đáng kể."
        elif normalized_score < 90.0:
            level = "Cấp 4: Tối ưu"
            desc = "Doanh nghiệp khai thác tối đa dữ liệu số để phân tích, hỗ trợ đắc lực ra quyết định kịp thời và thực xả tối ưu hóa mô hình tổ chức cũng như kinh doanh."
        else:
            level = "Cấp 5: Tinh anh"
            desc = "Mô hình số hóa toàn diện khép kín, tối ưu liên tục theo thời gian thực nhờ trí tuệ nhân tạo, doanh nghiệp sở hữu năng lực tự động đổi mới sáng tạo không ngừng."

        return {
            "closeness_score": normalized_score,
            "dx_level": level,
            "level_description": desc,
            "V": V
        }

# Khởi tạo engine TOPSIS
topsis_engine = AnchoredTopsisEngine()

# ==========================================
# ĐIỂM CHỔI API CHÍNH (FastAPI Routes)
# ==========================================

@app.get("/api/health")
def api_health():
    """Kiểm tra tình trạng hoạt động của API lõi"""
    return {"status": "healthy", "service": "SME-DX TOPSIS Scoring Engine"}

@app.post("/api/topsis/evaluate", response_model=TopsisResultOutput)
def evaluate_topsis(payload: CompanyScoreInput):
    """
    Điểm cuối tiếp nhận điểm G3 (Nhận thức), G2 (Thâm nhập) và G7 (Ứng dụng đặc thù của 25 ngành hẹp),
    áp dụng thuật toán Anchored TOPSIS để trả về kết quả phân tích chuẩn tắc.
    """
    try:
        result = topsis_engine.calculate(
            payload.g3_score,
            payload.g2_score,
            payload.g7_score
        )
        
        return TopsisResultOutput(
            session_id=payload.session_id,
            closeness_score=result["closeness_score"],
            dx_level=result["dx_level"],
            level_description=result["level_description"],
            g3_normalized=payload.g3_score,
            g2_normalized=payload.g2_score,
            g7_normalized=payload.g7_score
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi hệ thống trong lúc tính điểm TOPSIS: {str(e)}")

# ==========================================
# KHỞI CHẠY (Thực thi khi gọi trực tiếp)
# ==========================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
