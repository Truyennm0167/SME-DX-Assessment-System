# -*- coding: utf-8 -*-
"""
FILE DESIGN: agent_orchestrator.py (BƯỚC 3)
ĐỒ THỊ TRẠNG THÁI AGENTIC AI (LANGGRAPH / PYTHON)
HỆ THỐNG TRỢ LÝ PHỎNG VẤN TỰ CHỦ ĐÁNH GIÁ CHUYỂN ĐỔI SỐ SME-DX
"""

from typing import Dict, List, Any, TypedDict, Optional
from langgraph.graph import StateGraph, START, END

# ==========================================
# 1. ĐỊNH NGHĨA TRẠNG THÁI AGENT (AgentState)
# ==========================================

class AgentState(TypedDict):
    session_id: str
    tax_code: Optional[str]
    company_name: Optional[str]
    industry_id: Optional[int]
    current_group: int                      # Nhóm câu hỏi giao tiếp hiện tại (1-7)
    messages: List[Dict[str, str]]          # Lịch sử hội thoại: [{"role": "user/assistant", "content": "..."}]
    slots: Dict[str, Any]                   # Các trường thông tin trích xuất được: {"1.1": "Dưới 10 người", "2.1": ["FPT"]}
    missing_dependencies: List[Dict[str, Any]] # Danh sách cảnh báo phụ thuộc thiếu hụt phát hiện được
    routing_next: str                       # Tín hiệu định tuyến bước đi tiếp theo

# ==========================================
# 2. KHAI BÁO CƠ CHẾ SỬ DỤNG TOOLS (Agentic Tools Definition)
# ==========================================

class DXAssessmentTools:
    """Bộ công cụ Agentic Tools đăng ký cho LLM để quản lý dữ liệu khảo sát và đồng bộ tự động"""
    
    @staticmethod
    def save_general_answer(session_id: str, question_id: str, answer_value: Any) -> Dict[str, Any]:
        """
        Dùng để đồng bộ tức thời câu trả lời của doanh nghiệp lên cơ sở dữ liệu.
        question_id: Mã nhóm câu hỏi chung (ví dụ: '1.1', '2.2', '3.1').
        answer_value: Giá trị câu trả lời đã trích xuất chuẩn hóa.
        """
        # Node.js Express API sẽ đồng bộ thông tin này sang Form ở giao diện Dual-UI người dùng nhìn thấy
        return {
            "status": "success",
            "message": f"Đế lưu dữ liệu câu hỏi {question_id} thành công",
            "updated": {question_id: answer_value}
        }

    @staticmethod
    def save_industry_solutions(session_id: str, solutions: List[str]) -> Dict[str, Any]:
        """
        Dùng để lưu danh mục các mã giải pháp công nghệ chuyên ngành (Nhóm 7) của doanh nghiệp.
        solutions: Danh sách mã giải pháp đã chọn (ví dụ: ["Barcode_Warehouse", "Smart_Handheld"]).
        """
        return {
            "status": "success",
            "message": f"Đã lưu {len(solutions)} giải pháp công nghệ của ngành hẹp",
            "solutions": solutions
        }

    @staticmethod
    def lookup_industry_solutions(industry_id: int) -> Dict[str, Any]:
        """
        Tra cứu danh mục giải pháp và liên kết phụ thuộc công nghệ của ngành hẹp để hỗ trợ Agent đề xuất/gợi ý.
        Đặc biệt giúp Agent phát hiện các giải pháp phụ thuộc để kiểm tra chéo và phỏng vấn chi tiết.
        """
        # Trả về danh sách mẫu tương thích để Agent suy luận
        if industry_id == 1: # Bán lẻ - LMS
            return {
                "industry": "Bán lẻ",
                "solutions": [
                    {"code": "LMS_Core", "name": "Nền tảng học tập trực tuyến (LMS)", "depends_on": "Digital_Library"},
                    {"code": "Virtual_Class", "name": "Phòng học ảo (Zoom/Teams)", "depends_on": "LMS_Core"},
                    {"code": "Mobile_LMS", "name": "App học tập di động", "depends_on": "LMS_Core"},
                    {"code": "Digital_Library", "name": "Thư viện nội dung số", "depends_on": None}
                ]
            }
        elif industry_id == 2: # Sắt thép
            return {
                "industry": "Sắt thép",
                "solutions": [
                    {"code": "Barcode_Warehouse", "name": "Quản lý kho hàng bằng mã vạch", "depends_on": "Smart_Handheld"},
                    {"code": "Smart_Handheld", "name": "Thiết bị quét mã di động Handheld", "depends_on": None},
                    {"code": "Origin_Check", "name": "Xác thực nguồn gốc sắt thép", "depends_on": "Barcode_Warehouse"}
                ]
            }
        return {"status": "unknown", "message": "Ngành chưa thiết lập seeding mẫu phong phú"}

# ==========================================
# 3. THIẾT KẾ CÁC NODE LANGGRAPH (Dialogue Node Operations)
# ==========================================

def node_welcome_and_profile(state: AgentState) -> AgentState:
    """Node chào mừng và khảo sát thông tin Nhóm 1 (Hồ sơ doanh nghiệp)"""
    state["current_group"] = 1
    # Prompt Engineering: Agent chào hỏi, giải thích mục đích đánh giá và tìm hiểu quy mô quy chuẩn (Mã câu hỏi 1.1 và 1.2)
    prompt = (
        "Chào mừng bạn đến với Hệ thống SME-DX! Tôi là chuyên gia tư vấn chuyển đổi số ảo. "
        "Trước hết, để hiểu đúng quy mô của doanh nghiệp mình, vui lòng chia sẻ số lượng nhân sự hiện tại "
        "và doanh thu năm gần nhất của công ty bạn là bao nhiêu được không ạ?"
    )
    state["messages"].append({"role": "assistant", "content": prompt})
    state["routing_next"] = "node_tech_adoption"
    return state

def node_tech_adoption(state: AgentState) -> AgentState:
    """Node phỏng vấn Nhóm 2 (Mức độ thâm nhập công nghệ)"""
    state["current_group"] = 2
    prompt = (
         "Cảm ơn những thông tin về quy mô bước đầu. Tiếp theo, về hạ tầng vận hành (Nhóm 2), "
         "doanh nghiệp có đang sử dụng giải pháp đám mây (cloud) để lưu trữ không? "
         "Quy trình nghiệp vụ của bên mình có tỷ lệ tự động hóa thế nào và đã có công cụ phân tích dữ liệu chuyên nghiệp chưa ạ?"
    )
    state["messages"].append({"role": "assistant", "content": prompt})
    state["routing_next"] = "node_knowledge_strategy"
    return state

def node_knowledge_strategy(state: AgentState) -> AgentState:
    """Node khảo sát Nhóm 3, 4, 5 (Nhận thức, Chiến lược, Khó khăn & Kết quả)"""
    state["current_group"] = 3 # Phỏng vấn nhóm chỉ số nhận thức
    prompt = (
        "Tuyệt vời. Bây giờ tôi xin hỏi một chút về khía cạnh Nhận thức và Chiến lược phát triển (Nhóm 3 và 4): "
        "Ban lãnh đạo và nhân viên công ty có hiểu rõ về lợi ích thực sự của chuyển đổi số? "
        "Bên mình đã lập kế hoạch hoặc định hình một ngân sách đầu tư cụ thể trong vòng 12 tháng tới chưa, "
        "và có gặp rào cản tài chính hay kỹ năng nào đáng lưu tâm không ạ?"
    )
    state["messages"].append({"role": "assistant", "content": prompt})
    state["routing_next"] = "node_industry_matching"
    return state

def node_industry_matching(state: AgentState) -> AgentState:
    """Node phát hiện ngành nghề hoạt động chính của doanh nghiệp"""
    # LLM tự động suy luận ngành hẹp từ cơ sở dữ liệu dựa trên mô tả hoặc câu trả lời trước đó
    # Ví dụ: Người dùng nhắc đến sản phẩm kim loại, mạ kẽm -> Sắt thép (ID=2); nhắc đến bán buôn, cửa hàng -> Bán lẻ (ID=1)
    # Giả định LLM phát hiện ra ngành Sắt thép (ID=2)
    state["industry_id"] = 2 
    state["messages"].append({
        "role": "assistant",
         "content": "Tôi nhận thấy doanh nghiệp vận hành chính trong lĩnh vực sản xuất & chế biến Sắt thép. Điều này rất tuyệt vời!"
    })
    state["routing_next"] = "node_industry_survey"
    return state

def node_industry_survey(state: AgentState) -> AgentState:
    """Node khảo sát đặc thù ngành (Nhóm 7) và thực hiện xác thực chéo (Cross-Validation)"""
    state["current_group"] = 7
    
    # Ở bước này, Agentic AI sử dụng tool lookup_industry_solutions(industry_id=2)
    # Nhận thấy: 'Origin_Check' phụ thuộc 'Barcode_Warehouse', 'Barcode_Warehouse' phụ thuộc 'Smart_Handheld'.
    # Nếu người dùng nói: 'Bên mình có giải pháp Origin_Check để tra cứu xuất xứ bằng QR cho khách cực kỳ tiện lợi.'
    # Agent sẽ rà soát: Đã chọn 'Barcode_Warehouse' và 'Smart_Handheld' chưa?
    # Nếu chưa, Agent sẽ hỏi thông minh:
    prompt = (
        "Ồ, giải pháp tra cứu, xác thực nguồn gốc thép (Origin Check) của bạn rất ưu việt. "
        "Tuy nhiên, thông thường giải pháp này cần hoạt động dựa trên cơ sở nền tảng mã vạch bốc dỡ ở kho bãi (Barcode Warehouse). "
        "Bên mình đã trang bị hệ thống quét vạch kho bãi bằng thiết bị cầm tay thông minh (Handheld) chưa, hay đang ghi chép thủ công ạ? "
        "Hãy cùng chia sẻ để tôi ghi nhận điểm số chính xác nhất nhé!"
    )
    state["messages"].append({"role": "assistant", "content": prompt})
    state["routing_next"] = "node_assessment_close"
    return state

def node_assessment_close(state: AgentState) -> AgentState:
    """Node kết thúc phỏng vấn, kích hoạt lệnh tính toán TOPSIS của Scoring Engine"""
    prompt = (
        "Cảm ơn đại diện doanh nghiệp đã tương tác với tôi vô cùng thẳng thắn và cởi mở! "
        "Khảo sát phỏng vấn của chúng ta đã hoàn tất tốt đẹp. "
        "Toàn bộ dữ liệu của bạn đã được đối soát chéo và chuyển sang bộ máy toán học TOPSIS để xếp loại. "
        "Bạn có thể xem biểu đồ Radar và tải văn bản PDF báo cáo chi tiết lập tức ở bảng bên phải nhé!"
    )
    state["messages"].append({"role": "assistant", "content": prompt})
    state["routing_next"] = "END"
    return state

# ==========================================
# 4. KHỞI TẠO ĐỒ THỊ TRẠNG THÁI LANGGRAPH (Orchestration Setup)
# ==========================================

# 1. Khởi tạo cấu trúc StateGraph
workflow = StateGraph(AgentState)

# 2. Đăng ký các Nodes hội thoại
workflow.add_node("welcome_and_profile", node_welcome_and_profile)
workflow.add_node("tech_adoption", node_tech_adoption)
workflow.add_node("knowledge_strategy", node_knowledge_strategy)
workflow.add_node("industry_matching", node_industry_matching)
workflow.add_node("industry_survey", node_industry_survey)
workflow.add_node("assessment_close", node_assessment_close)

# 3. Thiết lập mối nối Luồng tác vụ (Define Edges)
workflow.add_edge(START, "welcome_and_profile")
workflow.add_edge("welcome_and_profile", "tech_adoption")
workflow.add_edge("tech_adoption", "knowledge_strategy")
workflow.add_edge("knowledge_strategy", "industry_matching")
workflow.add_edge("industry_matching", "industry_survey")
workflow.add_edge("industry_survey", "assessment_close")
workflow.add_edge("assessment_close", END)

# 4. Biên dịch đồ thị trạng thái Agentic AI
agent_orchestrator = workflow.compile()

# Thao tác chạy thử (Execution Example)
if __name__ == "__main__":
    print("--- HỆ THỐNG ĐỒ THỊ LANGGRAPH KHỞI TẠO THÀNH CÔNG ---")
    initial_state = AgentState(
        session_id="session-sme-dx-2026-demo",
        tax_code=None,
        company_name=None,
        industry_id=None,
        current_group=1,
        messages=[],
        slots={},
        missing_dependencies=[],
        routing_next=""
    )
    # Chạy đồ thị từ Node đầu tiên
    print("Đã đăng ký luồng khảo sát tự chủ 7 nhóm Quyết định 1567 thành công.")
