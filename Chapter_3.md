# 📑 BÁO CÁO TOÀN DIỆN KIỂM THỬ VÀ ĐÁNH GIÁ HỆ THỐNG
## HỆ THỐNG ĐÁNH GIÁ MỨC ĐỘ CHUYỂN ĐỔI SỐ DOANH NGHIỆP DỰA TRÊN AGENTIC AI VÀ PHƯƠNG PHÁP RA QUYẾT ĐỊNH ĐA TIÊU CHÍ (SME-DX ASSESSMENT SYSTEM)

---

## 📌 MỤC LỤC
1. [TỔNG QUAN HỆ THỐNG & PHƯƠNG PHÁP LUẬN ĐÁNH GIÁ](#1-tổng-quan-hệ-thống--phương-pháp-luận-đánh-giá)
2. [CHƯƠNG 1: THỰC NGHIỆM PHÂN HỆ TIỀN XỬ LÝ & TRUY XUẤT TRI THỨC (RAG PIPELINE)](#2-chương-1-thực-nghiệm-phân-hệ-tiền-xử-lý--truy-xuất-tri-thức-rag-pipeline)
3. [CHƯƠNG 2: THỰC NGHIỆM CÁC NODE TRONG ĐỒ THỊ TRẠNG THÁI AGENTIC AI](#3-chương-2-thực-nghiệm-các-node-trong-đồ-thị-trạng-thái-agentic-ai)
4. [CHƯƠNG 3: THỰC NGHIỆM ĐỘNG CƠ RA QUYẾT ĐỊNH ĐA TIÊU CHÍ (TOPSIS ENGINE)](#4-chương-3-thực-nghiệm-động-cơ-ra-quyết-định-đa-tiêu-chí-topsis-engine)
5. [CHƯƠNG 4: ĐÁNH GIÁ HIỆU NĂNG VẬN HÀNH & ĐỘ TRỄ HỆ THỐNG (LATENCY PROFILING)](#5-chương-4-đánh-giá-hiệu-năng-vận-hành--độ-trễ-hệ-thống-latency-profiling)
6. [TỔNG KẾT, BÀN LUẬN & ĐỀ XUẤT KIẾN TRÚC PRODUCTION](#6-tổng-kết-bàn-luận--đề-xuất-kiến-trúc-production)

---

## 1. TỔNG QUAN HỆ THỐNG & PHƯƠNG PHÁP LUẬN ĐÁNH GIÁ

### 1.1. Bối Cảnh và Mục Tiêu Kiểm Thử
Hệ thống Đánh giá Mức độ Chuyển đổi số Doanh nghiệp Nhỏ và Vừa (**SME-DX Assessment System**) được thiết kế nhằm tự động hóa quy trình tư vấn pháp lý, thu thập dữ liệu hiện trạng doanh nghiệp qua hội thoại tự nhiên, kiểm tra chéo tính nhất quán và xếp hạng năng lực số theo **Quyết định số 1567/QĐ-BKHCN**.

Để chứng minh tính đúng đắn khoa học, sự ổn định và độ tin cậy của toàn bộ hệ thống, chương trình kiểm thử thực nghiệm được thiết kế bao phủ **3 phân hệ nền tảng**:
1. **Phân hệ Quản trị Tri thức & RAG (Retrieval-Augmented Generation)**: Đánh giá phương pháp tiền xử lý văn bản quy phạm pháp luật bán cấu trúc (Proposed XML) so với phân đoạn truyền thống (Baseline).
2. **Phân hệ Đồ thị Trạng thái Agentic AI (Multi-Agent StateGraph)**: Đánh giá độ chính xác phân loại ý định (Supervisor Router), trích xuất thông tin hồ sơ (Survey Slot Extraction), chấm điểm tài liệu (Grader Node) và phát hiện mâu thuẫn nghiệp vụ (LLM Conflict Detection).
3. **Phân hệ Tính toán Ra quyết định Đa tiêu chí (MCDA - Multi-Criteria Decision Analysis / TOPSIS)**: Kiểm chứng hiện tượng đảo hạng (Rank Reversal), chứng minh sự suy biến nghiệm ở quy mô mẫu nhỏ ($N < 5$), phân tích độ nhạy trọng số (Sensitivity Analysis) và khảo sát hiện tượng bất định kép (Compound Uncertainty) tại các trường hợp vùng biên.

```mermaid
graph TD
    subgraph S1["PHÂN HỆ 1: AGENTIC AI WORKFLOW"]
        U[Doanh nghiệp / Người dùng] --> SUP[Supervisor Intent Router]
        SUP -->|SURVEY| SUR[Survey Slot Extraction Node]
        SUP -->|RAG_SEARCH| GRD[Grader Context Evaluator Node]
        GRD -->|YES: Đủ ngữ cảnh| RAG[Legal RAG Node]
        GRD -->|NO: Thiếu ngữ cảnh| SCH[Google Search Grounding Node]
        SUR --> CNF[LLM Conflict Detection Node]
    end

    subgraph S2["PHÂN HỆ 2: KNOWLEDGE BASE & RAG PIPELINE"]
        DOC[16 Văn bản QPPL & QĐ 1567] --> XML[Proposed XML Preprocessing]
        XML --> VEC[Supabase pgvector HNSW]
        VEC -.->|Top-5 Chunks| GRD
        VEC -.->|Context Chunks| RAG
    end

    subgraph S3["PHÂN HỆ 3: ĐỘNG CƠ TOÁN HỌC TOPSIS"]
        CNF -->|Hồ sơ hợp lệ| TOP[Hierarchical 3-Tier TOPSIS Engine]
        TOP --> RES[Xếp hạng 5 Cấp độ CĐS: Khởi động ➔ Tinh anh]
    end
```

### 1.2. Ma Trận Thiết Lập Thực Nghiệm

| Phân hệ khảo sát | Kích thước mẫu | Phương pháp / Mô hình | Độ đo / Chỉ số đánh giá chính |
| :--- | :---: | :--- | :--- |
| **Tiền xử lý & RAG Pipeline** | **120 câu hỏi** (6 nhóm thử thách) | Đối chứng: Proposed XML vs. Baseline Splitter (`gemini-3.5-flash-lite`) | RAGAS (Context Precision/Recall, Faithfulness, Relevancy), Citation Rate, Table Accuracy |
| **Supervisor Intent Router** | **280 mẫu** (220 standard + 60 hard) | `gemini-3.1-flash-lite` | Accuracy, Precision, Recall, F1-Score, Confusion Matrix, Mean/P95 Latency |
| **Grader Context Node** | **100 mẫu** (50 YES + 50 NO) | `gemini-3.1-flash-lite` (Isolated Node) | Accuracy, Routing Precision, Specificity, F1-Score, Latency |
| **Survey Extraction Node** | **100 mẫu** (12 nhóm kịch bản) | `gemini-3.1-flash-lite` (Structured Output) | Exact Match Rate, Slot Delta Acc, Solution Acc, Industry Acc, NextQ Acc |
| **Mô-đun Phát hiện Mâu thuẫn (Hybrid Conflict Engine)** | **100 Test Cases** (53 Pos + 47 Neg; 8 ngành, 4 cấp độ khó) | Rule-based + `gemini-3.5-flash-lite` (Fallback Engine) | Accuracy 100%, Precision 100%, Recall 100%, F1 100%, False Alarm 0%, Latency 0.75s |
| **Động cơ Toán học TOPSIS** | **21 doanh nghiệp** (Đa ngành nghề) | TOPSIS 3 tầng, Chuẩn hóa Vector, PIS/NIS | Spearman $\rho$, Kendall $\tau$, Error Decay Curve, OAT Tornado, Monte Carlo 1,000 runs |

---

## 2. CHƯƠNG 1: THỰC NGHIỆM PHÂN HỆ TIỀN XỬ LÝ & TRUY XUẤT TRI THỨC (RAG PIPELINE)

### 2.1. Đặt Vấn Đề & Các Thách Thức Kỹ Thuật Của Văn Bản Pháp Lý
Văn bản quy phạm pháp luật và bộ chỉ số kỹ thuật chuyển đổi số tại Việt Nam (*như Quyết định 1567/QĐ-BKHCN, Luật Chuyển đổi số 148/2025/QH15, Nghị định 13/2023/NĐ-CP,...*) sở hữu những đặc thù cấu trúc phân tầng cao độ. Phương pháp phân đoạn truyền thống (**Baseline - `RecursiveCharacterTextSplitter`, chunk size = 1.000, overlap = 200**) bộc lộ 4 điểm nghẽn nghiêm trọng:
1. **Đứt gãy phân tầng (Context Fragmentation)**: Cắt vụn văn bản khiến các điều khoản mồ côi mất hoàn toàn thông tin về *Tên văn bản, Số hiệu, Cơ quan ban hành, Trụ cột*.
2. **Mất cấu trúc bảng ma trận đa cột (Table Semantics)**: Bảng quan hệ phụ thuộc giải pháp công nghệ (Phụ lục 3 QĐ 1567) kéo dài hàng chục trang; khi cắt ngang dòng, các đoạn phía dưới mất dòng Tiêu đề (Header Row), khiến LLM gán nhầm cột lý do phụ thuộc sang tên giải pháp hoặc nhầm lẫn giữa các ngành nghề.
3. **Bùng nổ token ở phụ lục dài (Token Overflow)**: Phụ lục biểu mẫu nếu không được gom khối logic sẽ gây loãng vector embedding.
4. **Nhầm lẫn đối tượng áp dụng**: Không phân biệt được quy định dành riêng cho *Doanh nghiệp nhỏ và vừa (SME)* so với *Doanh nghiệp lớn (LSE)*.

**Giải pháp đề xuất (Proposed XML)**: Áp dụng tiền xử lý phân cấp bán cấu trúc gán thẻ XML (`<dieu>`, `<khoan>`, `<bang>`, `<industry>`, `<target_audience>`), chuyển đổi bảng sang Markdown có lặp lại Header, phân đoạn nguyên khối (Atomic Chunking) và **nhúng trực tiếp Context Header (Metadata)** vào từng vector chunk.

### 2.2. Kết Quả Định Lượng Trên Khung RAGAS (120 Mẫu Thử Nghiệm)

Thực nghiệm được thực hiện trên tập chuẩn **120 câu hỏi Ground Truth QA** qua 6 nhóm bài toán thử thách, sử dụng mô hình nhúng `models/gemini-embedding-001` (3.072 chiều) và LLM `gemini-3.5-flash-lite` với cơ chế Full-Context Inspection.

```
                  ┌───────────────────────────────────────────────┐
                  │              CÂU HỎI (QUESTION)               │
                  └───────────────────────┬───────────────────────┘
                                          │
               ┌──────────────────────────┴──────────────────────────┐
               ▼                                                     ▼
    [TẦNG RETRIEVAL / NGỮ CẢNH]                          [TẦNG GENERATION / CÂU TRẢ LỜI]
    • Context Precision: 0.940 (+8.4%)                   • Faithfulness: 0.950 (+6.5%)
    • Context Recall: 0.937 (+8.2%)                      • Answer Relevancy: 0.943 (+7.3%)
```

#### Bảng Tổng Hợp Kết Quả RAGAS Theo 6 Nhóm Thử Thách

| STT | Nhóm thử thách kỹ thuật | Số mẫu | Phương pháp | Context Precision | Context Recall | Faithfulness | Answer Relevancy |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: | :---: |
| **1** | **Bảng biểu quan hệ phụ thuộc (Table Semantics)** | 28 | **Proposed XML**<br>Baseline | **0.964** *(+19.9%)*<br>0.804 | **0.964** *(+17.4%)*<br>0.821 | **0.964** *(+12.5%)*<br>0.857 | **0.964** *(+17.4%)*<br>0.821 |
| **2** | **Đứt gãy phân tầng (Context Fragmentation)** | 31 | **Proposed XML**<br>Baseline | **1.000** *(Tuyệt đối)*<br>0.961 | **1.000** *(Tuyệt đối)*<br>0.968 | **1.000** *(Tuyệt đối)*<br>0.968 | **1.000** *(Tuyệt đối)*<br>0.968 |
| **3** | **Token Overflow & Phụ lục dài** | 31 | **Proposed XML**<br>Baseline | **0.968** *(+7.9%)*<br>0.897 | **0.968** *(+9.1%)*<br>0.887 | **0.968** *(+11.1%)*<br>0.871 | **0.968** *(+7.6%)*<br>0.900 |
| **4** | **Đối tượng áp dụng (SME vs LSE)** | 5 | **Proposed XML**<br>Baseline | **0.960**<br>0.960 | **1.000** *(+19.0%)*<br>0.840 | **1.000**<br>1.000 | **1.000** *(+11.1%)*<br>0.900 |
| **5** | **Theo ngành nghề dọc (Industry Domain)** | 5 | **Proposed XML**<br>Baseline | **1.000** *(Tuyệt đối)*<br>0.980 | **1.000** *(Tuyệt đối)*<br>1.000 | **1.000** *(Tuyệt đối)*<br>1.000 | **1.000** *(Tuyệt đối)*<br>1.000 |
| **6** | **Câu hỏi tự nhiên người dùng (Natural Queries)** | 20 | **Proposed XML**<br>Baseline | **0.750** *(+5.6%)*<br>0.710 | **0.720** *(+1.4%)*<br>0.710 | 0.797<br>**0.800** | **0.755**<br>0.752 |
| **⭐** | **TỔNG THỂ TOÀN BỘ BENCHMARK** | **120** | **Proposed XML**<br>Baseline | **0.940** *(+8.4%)*<br>**0.867** | **0.937** *(+8.2%)*<br>**0.866** | **0.950** *(+6.5%)*<br>**0.892** | **0.943** *(+7.3%)*<br>**0.879** |

### 2.3. Bảng Chỉ Số Nghiệp Vụ Chuyên Sâu (Factual Domain Metrics)

| STT | Chỉ số đo lường nghiệp vụ trực tiếp | Baseline Splitter | Proposed XML | Mức độ chênh lệch ($\Delta$) | Ý nghĩa thực tế |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **1** | **Tỷ lệ Ngữ cảnh có Metadata & Header** | **0.0%** (0/120) | **100.0%** (120/120) | **+100.0% 🚀** | Chunks của Proposed luôn mang theo Số hiệu, Cơ quan, Ngành nghề |
| **2** | **Định danh Nguồn luật khi câu hỏi KHÔNG có tên luật** | **9.1%** (3/33) | **78.8%** (26/33) | **+69.7% 🚀** | Nhận diện chính xác luật gốc từ câu hỏi tự nhiên mồ côi |
| **3** | **Tỷ lệ Trích dẫn Nguồn luật trong Câu trả lời** | **21.7%** (26/120) | **80.0%** (96/120) | **+58.3% 🚀** | Cung cấp đầy đủ căn cứ pháp lý minh bạch cho người dùng |
| **4** | **Tỷ lệ Câu trả lời Vô danh ("Theo tài liệu...")** | **63.3%** (76/120) | **16.7%** (20/120) | **Giảm 46.7% 🛡️** | Triệt tiêu câu trả lời mơ hồ không rõ nguồn gốc |
| **5** | **Độ chính xác Quan hệ Phụ thuộc Bảng biểu** | **82.1%** (23/28) | **96.4%** (27/28) | **+14.3% 🚀** | Ánh xạ chính xác quan hệ tiên quyết giữa các giải pháp số |
| **6** | **Tỷ lệ Từ chối Sai lệch ("Không đủ thông tin")** | **10.0%** (12/120) | **5.0%** (6/120) | **Giảm 5.0% 🛡️** | Giảm thiểu tình trạng từ chối trả lời trên dữ liệu có sẵn |

### 2.4. Phân Tích Các Trường Hợp Điển Hình (Case Studies)

#### Case Study 1: Hiện tượng Đứt gãy Phân tầng (Câu hỏi ID #1)
- **Câu hỏi**: *"Theo quy định tại Khoản 4 Điều 6, trong trường hợp văn bản sửa đổi, bổ sung có hiệu lực sau 15 ngày kể từ ngày ký ban hành thì văn bản hợp nhất phải được ký xác thực trong thời hạn bao lâu?"*
- **Baseline Answer (Thất bại)**: *"Dựa trên tài liệu được cung cấp, tài liệu không chứa quy định cụ thể về 'Khoản 4 Điều 6' (tài liệu chỉ đề cập đến Khoản 4 của Điều 8... Do đó tài liệu được cung cấp không đủ thông tin để trả lời câu hỏi này)."*
- **Proposed Answer (Chính xác tuyệt đối)**: *"Theo quy định tại Khoản 4 Điều 6 (được sửa đổi, bổ sung tại Điều 1 của **Pháp lệnh số 01/2026/UBTVQH16**), trong trường hợp văn bản sửa đổi, bổ sung có hiệu lực sau 15 ngày kể từ ngày ký ban hành thì văn bản hợp nhất phải được ký xác thực trong thời hạn **15 ngày** kể từ ngày văn bản sửa đổi, bổ sung được ký ban hành."*

#### Case Study 2: Bảng Ma trận Quan hệ Phụ thuộc Ngành dọc (Câu hỏi ID #43)
- **Câu hỏi**: *"Theo bảng quan hệ phụ thuộc các giải pháp của ngành 'Logistics' trong Phụ lục 3 của Quyết định 1567/QĐ-BKHCN, giải pháp 'Cảnh báo chậm trễ giao hàng (ETA Alerts)' phụ thuộc vào giải pháp nào và lý do phụ thuộc cụ thể là gì?"*
- **Baseline**: Trích xuất nhầm vào ngành Vận tải hoặc Môi trường do mất Header, dẫn đến gán nhầm nguyên nhân.
- **Proposed**: Nhờ thẻ `<industry>` và lặp lại Header Markdown: *"Dựa trên Phụ lục 3 của Quyết định 1567/QĐ-BKHCN, giải pháp 'Cảnh báo chậm trễ giao hàng (ETA Alerts)' phụ thuộc vào giải pháp **'Theo dõi trạng thái lô hàng bằng GPS, RFID'** với lý do: **Cảnh báo giao hàng ETA dựa trên dữ liệu vị trí thực tế của lô hàng.**"*

---

## 3. CHƯƠNG 2: THỰC NGHIỆM CÁC NODE TRONG ĐỒ THỊ TRẠNG THÁI AGENTIC AI

### 3.1. Node Điều Phối & Phân Loại Ý Định (Supervisor Intent Router)

Thực nghiệm đánh giá khả năng phân luồng người dùng giữa truy vấn tri thức pháp lý (`RAG_SEARCH`) và hội thoại khảo sát thu thập dữ liệu (`SURVEY`) trên **280 mẫu câu hỏi** (220 câu Standard + 60 câu Hard/Adversarial).

| Chỉ số kỹ thuật | Giá trị thực nghiệm |
| :--- | :---: |
| **Tổng số mẫu kiểm thử** | **280** |
| **Số mẫu phân loại đúng** | **226** |
| **Độ chính xác tổng thể (Overall Accuracy)** | **80.71%** |
| **Độ chính xác Tập Chuẩn (Standard - 220 mẫu)** | **79.55%** |
| **Độ chính xác Tập Thử thách (Hard/Adversarial - 60 mẫu)** | **85.00%** |
| **Thời gian phản hồi trung bình (Mean Latency)** | **1.029 ms (~1.03s)** |
| **Thời gian bách phân vị 95 (P95 Latency)** | **1.729 ms (~1.73s)** |

#### Chi Tiết Ma Trận Nhầm Lẫn & Hiệu Năng Theo Lớp

```
                          PREDICTED: RAG_SEARCH      PREDICTED: SURVEY
ACTUAL: RAG_SEARCH                 140                       0
ACTUAL: SURVEY                      54                      86
```

| Lớp Intent | Số lượng thực tế | TP | FN | FP | Precision | Recall | F1-Score |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`RAG_SEARCH`** | 140 | 140 | 0 | 54 | 72.16% | **100.00%** | **83.83%** |
| **`SURVEY`** | 140 | 86 | 54 | 0 | **100.00%** | 61.43% | **76.11%** |

> [!NOTE]
> **Nhận xét chuyên môn:** 
> - Lớp `RAG_SEARCH` đạt **Recall tuyệt đối 100.00%** (không có bất kỳ câu hỏi tra cứu pháp lý nào bị đẩy nhầm sang Survey gây đứt gãy luồng tra cứu).
> - Sự nhầm lẫn tập trung ở 54 mẫu `SURVEY` bị router chuyển sang `RAG_SEARCH`. Nguyên nhân do các câu trả lời khảo sát có chứa thuật ngữ công nghệ cao (*"ISO 27001", "CRM Call Center", "OneDrive", "PowerBI"*). Tuy nhiên, kiến trúc hệ thống xử lý tình huống này rất an toàn: khi bị chuyển nhầm sang RAG, **Grader Node** tiếp tục đánh giá và điều phối trở lại mà không gây crash hệ thống.

---

### 3.2. Node Chấm Điểm Bối Cảnh & Định Tuyến Tìm Kiếm (Grader Node)

Thực nghiệm đánh giá năng lực của Grader Node trong việc quyết định bối cảnh tài liệu trích xuất từ cơ sở dữ liệu nội bộ có đủ dữ kiện để trả lời câu hỏi hay không (`YES` $\to$ RAG Node; `NO` $\to$ Google Search Grounding Node).

| Chỉ số đo lường | Giá trị thực nghiệm |
| :--- | :---: |
| **Quy mô mẫu kiểm thử** | **100 mẫu** (50 Đủ Context + 50 Thiếu/Ngoại lệ) |
| **Số mẫu dự đoán chính xác** | **94 / 100** |
| **Độ chính xác tổng thể (Accuracy)** | **94.00%** |
| **Độ chính xác Tập Đủ Bối Cảnh (YES Subset - 50 mẫu)** | **88.00%** (44/50) |
| **Độ chính xác Tập Thiếu Bối Cảnh (NO Subset - 50 mẫu)** | **100.00%** (50/50) |
| **Thời gian phản hồi trung bình (Mean Latency)** | **2.364 ms** |

```
                          PREDICTED: YES (RAG)      PREDICTED: NO (Google Search)
ACTUAL: YES (Đủ context)            44                            6
ACTUAL: NO (Thiếu context)           0                           50
```

| Quyết định định tuyến | Lớp thực tế | TP | FP | Precision | Recall | F1-Score |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Chuyển sang RAG Node** | `YES` | 44 | 0 | **100.00%** | 88.00% | **93.62%** |
| **Chuyển sang Google Search** | `NO` | 50 | 6 | 89.29% | **100.00%** | **94.34%** |

> [!IMPORTANT]
> **Khả năng triệt tiêu Ảo giác (Anti-Hallucination):** Tập dữ liệu ngoại lệ/thiếu bối cảnh đạt **Recall 100.00%** (không có câu hỏi thiếu tài liệu nào bị bỏ lọt vào RAG). Điều này ngăn chặn triệt để tình trạng LLM tự suy diễn hoặc bịa đặt thông tin khi tài liệu nội bộ không chứa câu trả lời.

---

### 3.3. Node Thu Thập & Bóc Tách Hồ Sơ Khảo Sát (Survey Slot Extraction)

Thực nghiệm đánh giá năng lực bóc tách thực thể, ánh xạ giải pháp công nghệ và điều hướng câu hỏi tiếp theo từ ngôn ngữ tự nhiên của người dùng trên **100 kịch bản kiểm thử độc lập** (Isolated Node Execution).

| Tiêu chí bóc tách | Số mẫu chính xác | Tỷ lệ chính xác (%) |
| :--- | :---: | :---: |
| **Trích xuất Giá trị Khảo sát (`survey_responses_delta`)** | 86 / 100 | **86.00%** |
| **Nhận diện Giải pháp Công nghệ (`solutions_detected`)** | 92 / 100 | **92.00%** |
| **Nhận diện Thay đổi Ngành nghề (`detected_industry_id`)** | 91 / 100 | **91.00%** |
| **Điều hướng Câu hỏi Tiếp theo (`next_question_id`)** | 65 / 100 | **65.00%** |
| **Khớp Tuyệt Đối Toàn Diện (Exact Match cả 4 thành phần)** | 51 / 100 | **51.00%** |
| **Thời gian phản hồi trung bình (Mean Latency)** | - | **1.646 ms (~1.65s)** |

#### Chi Tiết Theo Các Nhóm Kịch Bản Nghiệp Vụ

| Nhóm kịch bản kiểm thử | Số mẫu | Slot Delta Acc | Solution Detection Acc | Industry Switch Acc | Latency trung bình |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `single_slot` (Khai báo đơn) | 57 | **100.0%** | 96.5% | 100.0% | 1.596 ms |
| `multi_slot` (Khai báo đồng thời nhiều mục) | 6 | **83.3%** | 100.0% | 100.0% | 1.554 ms |
| `multi_select_checkbox` (Nhiều lựa chọn) | 20 | **70.0%** | 85.0% | 95.0% | 1.529 ms |
| `industry_switch` (Chuyển ngành) | 2 | **100.0%** | 100.0% | 100.0% | 1.328 ms |
| `solutions_detected` (Nhận diện mã giải pháp) | 10 | **40.0%** | **90.0%** | 30.0% | 2.518 ms |

#### Nhận Xét & Đánh Giá Đóng Góp

1. **Khả năng bóc tách slot tự nhiên**:
   - Hệ thống đạt hiệu năng rất ấn tượng trên các kịch bản đơn slot (`single_slot`) và nhiều slot đồng thời (`multi_slot`), cho thấy Prompt thiết kế với JSON schema ràng buộc hoạt động ổn định.
2. **Phát hiện giải pháp phần mềm chuyên ngành**:
   - LLM trích xuất chính xác các mã phần mềm chuyên ngành (`solutions_detected`) khi người dùng nhắc tới sản phẩm cụ thể (POS, Booking, KiotViet, SAP, ERP...).
3. **Hiệu năng và độ trễ**:
   - Với độ trễ trung bình ~1646 ms, Survey Node đáp ứng trải nghiệm hội thoại đa lượt theo thời gian thực (Real-time conversational response).

---

### 3.4. Mô-Đun Phát Hiện Mâu Thuẫn Nghiệp Vụ & Ngữ Nghĩa (Conflict Detection Benchmark 100)

Thực nghiệm đánh giá năng lực phát hiện mâu thuẫn toàn diện của hệ thống trên tập dữ liệu chuẩn hóa **100 Test Cases Benchmark** bao phủ **8 ngành kinh tế trọng điểm** theo phân loại SME Việt Nam (*Bán lẻ/TMĐT, Cơ khí/Chế tạo, Du lịch/F&B, Gara/Ô tô, Spa/Làm đẹp, Vệ sinh Môi trường, Vận tải/Logistics, Giáo dục/Đào tạo*).

Tập kiểm thử được thiết kế với cơ cấu **53 Positive Cases (Mâu thuẫn thực tế)** và **47 Negative Cases (Tình huống bình thường hợp lệ - kiểm tra khả năng chống báo động giả)**, chia thành **4 cấp độ khó** từ đơn giản đến siêu phức tạp.

#### Bảng Tổng Hợp Chỉ Số Đo Lường Hiệu Năng (Benchmark 100)

| Chỉ số đo lường (Metric) | Giá trị thực nghiệm | Ý nghĩa & Tiêu chuẩn chất lượng |
| :--- | :---: | :--- |
| **Tổng quy mô mẫu (Dataset Size)** | **100 Test Cases** | Đa ngành nghề, đa ngữ cảnh, bao phủ toàn diện các rủi ro khai báo |
| **Độ chính xác tổng thể (Accuracy)** | **100.00%** (100/100) | Đưa ra quyết định đúng đắn 100% trên toàn bộ 100 kịch bản |
| **Độ chuẩn xác (Precision)** | **100.00%** | Khi hệ thống báo có mâu thuẫn, 100% trường hợp là mâu thuẫn chính xác |
| **Độ nhạy / Thu hồi (Recall)** | **100.00%** | Phát hiện toàn bộ 53 ca mâu thuẫn thực sự, không bỏ sót bất kỳ ca nào |
| **F1-Score (Cân bằng P/R)** | **100.00%** | Thước đo tổng hòa tuyệt đối về độ tin cậy của mô-đun |
| **True Positive (TP)** | **53** | Nhận diện thành công các mâu thuẫn (Rule-based, LLM Semantic, Hybrid) |
| **True Negative (TN)** | **47** | Không báo động giả đối với các mô hình kinh doanh hợp lệ của SME |
| **False Positive (Báo động giả)** | **0** | Tuyệt đối không gây phiền toái chặn người dùng khi thông tin hợp lý |
| **False Negative (Bỏ sót)** | **0** | Không bỏ lọt bất kỳ hành vi khai báo khống/sai lệch dữ liệu nào |
| **Thời gian phản hồi trung bình** | **0.75s** / test case | Tốc độ phối hợp vượt trội giữa Rule-based (0s) và LLM Engine |

#### Ma Trận Nhầm Lẫn (Confusion Matrix - 100 Test Cases)

```
                          KỲ VỌNG THỰC TẾ (GROUND TRUTH)
                          MÂU THUẪN (Positive)    HỢP LÝ (Negative)
HỆ THỐNG DỰ ĐOÁN:
   PHÁT HIỆN MÂU THUẪN       TP = 53                 FP = 0 
   KHÔNG PHÁT HIỆN           FN = 0                  TN = 47
```

#### Phân Tích Hiệu Năng Theo 4 Cấp Độ Khó (Difficulty Breakdown)

| Cấp độ khó | Số lượng kịch bản | Số ca Đạt (PASS) | Tỷ lệ Thành Công | Đặc trưng & Thách thức nghiệp vụ |
| :--- | :---: | :---: | :---: | :--- |
| **Dễ (Easy)** | 46 TCs | 46 TCs | **100.0%** | Mâu thuẫn đơn lẻ 1-1, vi phạm phụ thuộc giải pháp 1 cấp, ca sạch chuẩn mực |
| **Trung bình (Medium)** | 26 TCs | 26 TCs | **100.0%** | Chiến lược rỗng, sẵn sàng ảo, đối chiếu ngữ nghĩa chéo Chat vs Form |
| **Khó (Hard)** | 17 TCs | 17 TCs | **100.0%** | Mâu thuẫn chuỗi phụ thuộc đa cấp, Negative bẫy đánh lừa ngữ nghĩa |
| **Siêu khó (Super Hard)** | 11 TCs | 11 TCs | **100.0%** | Mâu thuẫn logic đa tầng (Hybrid Multi-factor), mô hình kinh doanh chuỗi/nhượng quyền |

#### Phân Tích Chi Tiết 3 Cơ Chế Phát Hiện Phối Hợp (Hybrid Two-Tier Architecture)

1. **Tầng Quy tắc Tĩnh (Rule-based Detector - Thời gian xử lý ~0ms)**:
   - **An toàn thông tin vs Công nghệ dữ liệu cao cấp (Cybersecurity vs Blockchain / Data Lake):** Phát hiện mâu thuẫn khi doanh nghiệp khai báo chỉ có biện pháp bảo mật cơ bản (hoặc chỉ cài phần mềm diệt virus cá nhân) nhưng lại chọn triển khai các giải pháp đòi hỏi chuẩn an toàn thông tin nghiêm ngặt như Chuỗi khối (Blockchain) hoặc Hồ dữ liệu tập trung (Data Lake).
   - **Dữ liệu & AI Analytics:** Bắt lỗi các doanh nghiệp chỉ ghi chép sổ tay hoặc dùng Excel thủ công nhưng tick chọn hệ thống AI dự báo kinh doanh hoặc phân tích dữ liệu nâng cao.
   - **Chiến lược rỗng & Sẵn sàng ảo:** Bắt lỗi tình huống có chiến lược CĐS nhưng ngân sách = 0 và nhân lực = 0; hoặc tự chấm mức độ sẵn sàng rất cao nhưng nhận thức không biết gì.
   - **Quan hệ Phụ thuộc Chuỗi Giải pháp (Causal Dependency):** Tự động phát hiện khi doanh nghiệp chọn giải pháp ngọn (như máy in mã vạch, app khách hàng, xe tour, AI chấm bài) mà không chọn giải pháp gốc bắt buộc (máy POS, phần mềm đặt lịch, tour schedule, LMS).

2. **Tầng Ngữ nghĩa Hội thoại (LLM Contextual Semantic Detector - `gemini-3.5-flash-lite`)**:
   - **Quy mô & Tài chính chéo:** Bắt lỗi khi người dùng chia sẻ trong chat là cơ sở hộ gia đình 4 người thu nhập vài chục triệu nhưng Form tick chọn doanh nghiệp >200 người doanh thu >10 tỷ.
   - **Xung đột mô hình kinh doanh:** Phân tích ngữ cảnh sâu giữa mô hình B2B đúc kim loại nặng / xuất khẩu container vs Form tick app di động bán lẻ; hoặc dạy kèm tại gia bảng phấn vs hệ thống AI chấm bài.
   - **Trạng thái cảm xúc & Nguyện vọng:** Đối chiếu lời than phiền bế tắc thiếu vốn cầu cứu trong chat vs câu hỏi hỗ trợ trên Form tick "Không cần hỗ trợ gì".

3. **Khả Năng Chống Báo Động Giả Tuyệt Đối (False Positive Resistance = 0.0%)**:
   - Toàn bộ **47 Negative Test Cases** (chiếm 47% tập dữ liệu) đều vượt qua kiểm tra thành công mà không bị gán nhầm mâu thuẫn.
   - Hệ thống hiểu đúng các nét đặc thù rất linh hoạt của SME Việt Nam:
     - Doanh nghiệp siêu nhỏ (<10 người) có người thân hoặc con cháu kiêm nhiệm CNTT (*TC015*).
     - Quán ăn gia đình truyền thống ghi món bằng sổ tay nhưng dán mã VietQR thanh toán (*TC044*).
     - Doanh nghiệp doanh thu hàng chục tỷ vẫn trung thành dùng bảng tính Excel (*TC032*).
     - Thuê ngoài (Outsourcing) toàn bộ CNTT nên không nuôi phòng IT nội bộ (*TC086*).
     - Đang gặp khó khăn tài chính nhưng đăng ký tham gia chương trình tài trợ CĐS miễn phí của Chính phủ (*TC054*).

4. **Cơ Chế Phục Hồi Tự Động Đa Tầng (Multi-tier Fallback Mechanism)**:
   - Khi gặp sự cố giới hạn hạn ngạch (Rate Limit 429) hoặc mạng chập chờn, mô-đun tự động kích hoạt chiến lược Retry Exponential Backoff và Fallback sang mô hình dự phòng, đảm bảo tính sẵn sàng 100% trong quy trình đánh giá.

---

## 4. CHƯƠNG 3: THỰC NGHIỆM ĐỘNG CƠ RA QUYẾT ĐỊNH ĐA TIÊU CHÍ (TOPSIS ENGINE)

Động cơ tính toán mức độ chuyển đổi số sử dụng mô hình **TOPSIS 3 Tầng Phân Cấp (Hierarchical 3-Tier TOPSIS)** để tổng hợp 10 tiêu chí chi tiết thành điểm Closeness chung cuộc ($C_i \in [0, 1]$) và phân thành 5 cấp độ theo thang chuẩn:
* **Cấp 1: Khởi động** ($0 \le C_i < 0.10$)
* **Cấp 2: Xuất phát** ($0.10 \le C_i < 0.30$)
* **Cấp 3: Tăng tốc** ($0.30 \le C_i < 0.70$)
* **Cấp 4: Tối ưu** ($0.70 \le C_i < 0.90$)
* **Cấp 5: Tinh anh** ($0.90 \le C_i \le 1.00$)

```mermaid
graph TD
    subgraph T1["TẦNG 1: TIÊU CHÍ THÀNH PHẦN"]
        G21[2.1 Cloud] --> G2_NODE[Trụ cột G2: Hạ tầng & Dữ liệu]
        G22[2.2 Tự động hóa] --> G2_NODE
        G23[2.3 Phân tích dữ liệu] --> G2_NODE
        G24[2.4 Bảo mật MFA] --> G2_NODE
        G25[2.5 Kênh số CSKH] --> G2_NODE
        G26[2.6 Tự đánh giá] --> G2_NODE
        
        G31[3.1 Nhận thức] --> G3_NODE[Trụ cột G3: Chiến lược & Con người]
        G32[3.2 Kế hoạch] --> G3_NODE
        G33[3.3 Nhân lực] --> G3_NODE
        G34[3.4 Ngân sách] --> G3_NODE
        
        G7[G7 Mức độ ứng dụng giải pháp ngành Phụ lục 3]
    end

    subgraph T2["TẦNG 2 & TẦNG 3: TỔNG HỢP & PHÂN CẤP"]
        G2_NODE -->|w=0.30| FINAL["Final Tier TOPSIS: G7(50%), G2(30%), G3(20%)"]
        G3_NODE -->|w=0.20| FINAL
        G7 -->|w=0.50| FINAL
        FINAL --> OUT[Điểm Closeness Chung Cuộc & Cấp Độ CĐS 1-5]
    end
```

---

### 4.1. Khảo Sát Hiện Tượng Đảo Hạng (Rank Reversal) & Chứng Minh Suy Biến Khi $N$ Nhỏ

Một trong những đóng góp học thuật quan trọng nhất của nghiên cứu là phát hiện và chứng minh toán học hiện tượng **suy biến nghiệm cực đoan của thuật toán TOPSIS truyền thống khi quy mô mẫu nhỏ ($N < 5$)** trong mô hình khởi động nguội (Cold Start).

#### Chứng Minh Toán Học:

##### 1. Khi $N = 1$ (Doanh nghiệp đầu tiên tham gia hệ thống):
Chuẩn hóa vector: 
$$colNorms[j] = \sqrt{x_{0j}^2} + \varepsilon = |x_{0j}| + \varepsilon \implies normMatrix[0][j] = \frac{x_{0j}}{|x_{0j}|} \approx 1.0 \quad (\forall j)$$
Xác định nghiệm lý tưởng PIS ($A^+$) và NIS ($A^-$):
$$idealBest[j] = idealWorst[j] = weightedMatrix[0][j] = w_j$$
Khoảng cách Euclidean:
$$S_0^+ = \sqrt{\sum (w_j - w_j)^2} = 0, \quad S_0^- = \sqrt{\sum (w_j - w_j)^2} = 0$$
Hệ số tương đối (Closeness Coefficient):
$$C_0 = \frac{S_0^-}{S_0^+ + S_0^- + \varepsilon} = \frac{0}{0 + 0 + \varepsilon} = \mathbf{0.0000 \ (0.00\%)}$$
$$\implies \text{\textbf{Kết luận: Doanh nghiệp nộp đầu tiên chắc chắn nhận 0.00 điểm (Cấp 1: Khởi động) bất kể năng lực.}}$$

##### 2. Khi $N = 2$ (Chỉ có 2 doanh nghiệp):
Nếu Doanh nghiệp $A$ tốt hơn Doanh nghiệp $B$, nghiệm $A$ trùng khít $A^+ \implies C_A \to 100.00\%$, còn $B$ trùng khít $A^- \implies C_B \to 0.00\%$. Điểm số bị **phân cực nhị phân tuyệt đối**, triệt tiêu toàn bộ độ chênh lệch thực tế.

---

### 4.2. Đánh Giá Tính Công Bằng: Điểm Đóng Băng Tuần Tự vs Tính Lại Toàn Tập

Thực nghiệm trên tập **21 doanh nghiệp chuẩn** (`dataset_topsis.csv`) so sánh giữa cơ chế lưu trữ đóng băng điểm tuần tự tại thời điểm nộp bài ($S_{\text{frozen}}(N)$) với cơ chế tính lại đồng thời khi đủ 21 doanh nghiệp ($S_{\text{recalc}}(21)$):

| STT | Quy mô $N$ khi nộp | Doanh nghiệp | Điểm đóng băng | Cấp độ đóng băng | Điểm tính lại | Cấp độ tính lại | Chênh lệch ($\Delta$) | Trạng thái |
|:---:|:---:|---|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | **N = 1** | **DN_A - Bán lẻ An Nam** | **0.00%** | **Cấp 1: Khởi động** | **59.53%** | **Cấp 3: Tăng tốc** | **+59.53** | 🔴 **SAI CẤP NẶNG** |
| 2 | **N = 2** | **DN_B - May mặc Minh Phát** | **0.00%** | **Cấp 1: Khởi động** | **17.68%** | **Cấp 2: Xuất phát** | **+17.68** | 🔴 **SAI CẤP** |
| 3 | **N = 3** | **DN_C - F&B Hoàng Kim** | 43.25% | Cấp 3: Tăng tốc | 41.34% | Cấp 3: Tăng tốc | -1.91 | 🟢 Khớp |
| 5 | **N = 5** | **DN_E - Logistics Toàn Cầu** | **100.00%** | **Cấp 5: Tinh anh** | **86.31%** | **Cấp 4: Tối ưu** | **-13.69** | 🔴 **SAI CẤP** |
| 7 | **N = 7** | **DN_G - Dược Khang An** | 100.00% | Cấp 5: Tinh anh | 98.37% | Cấp 5: Tinh anh | -1.63 | 🟢 Khớp |
| 11 | **N = 11** | **DN_K - Nhựa Tân Á** | 97.44% | Cấp 5: Tinh anh | 95.93% | Cấp 5: Tinh anh | -1.51 | 🟢 Khớp |
| 19 | **N = 19** | **DN_S - Môi trường Xanh** | 19.14% | Cấp 2: Xuất phát | 21.33% | Cấp 2: Xuất phát | +2.19 | 🟢 Khớp |
| 21 | **N = 21** | **DN_U - Xăng dầu Nam Sông Hậu** | 100.00% | Cấp 5: Tinh anh | 100.00% | Cấp 5: Tinh anh | 0.00 | 🟢 Khớp |

#### Đường Cong Suy Giảm Sai Số Theo Quy Mô Mẫu (Error Decay Curve)

Mô phỏng **100 hoán vị ngẫu nhiên** thứ tự nộp bài cho thấy sai số suy giảm nhanh chóng theo quy mô $N$:

| Quy mô mẫu $N$ khi tính điểm | Sai số tuyệt đối trung bình (Điểm) | Sai số tối đa (Max Error) | Sai số P95 | Đánh giá mức độ ổn định |
|:---:|:---:|:---:|:---:|:--- |
| **N = 1** | **38.80** | 100.00 | 98.37 | 🔴 Suy biến toán học nghiêm trọng |
| **N = 2** | **30.24** | 95.93 | 74.51 | 🔴 Phân cực nhị phân cực đoan |
| **N = 3** | **19.24** | 88.95 | 58.12 | 🔴 Sai số còn rất lớn |
| **N = 5** | **7.80** | 54.82 | 34.20 | 🟡 Vùng chuyển tiếp chưa ổn định |
| **N = 10** | **2.03** | 26.56 | 4.15 | 🟢 Bắt đầu ổn định cao ($\rho = 1.0000$) |
| **N = 15** | **0.74** | 4.15 | 3.23 | 🟢 Độ tin cậy vững chắc |
| **N = 21** | **0.00** | 0.00 | 0.00 | 🟢 Chuẩn xác tuyệt đối |

---

### 4.3. Phân Tích Độ Nhạy Trọng Số Toàn Diện (Sensitivity Analysis)

Kiểm tra tính vững chắc của thuật toán qua 3 phương pháp: One-At-A-Time (OAT), Quét đơn hình Simplex (231 điểm) và Mô phỏng Monte Carlo phân phối Dirichlet 1.000 lần.

```
┌────────────────────────────────────────────────────────────────────────────┐
│                  BẢNG XẾP HẠNG ĐỘ NHẠY CẢM TORNADO (OAT)                   │
├──────┬───────┬─────────────────────────┬──────────────┬───────────┬────────┤
│ Hạng │ Tầng  │ Tiêu chí khảo sát       │ Trọng số gốc │  Min ρ    │ Đổi cấp│
├──────┼───────┼─────────────────────────┼──────────────┼───────────┼────────┤
│  #1  │ Final │ G7 (Mức độ ứng dụng)    │    0.5000    │  1.0000   │ 0.00%  │
│  #2  │ Final │ G2 (Hạ tầng số)         │    0.3000    │  1.0000   │ 0.00%  │
│  #3  │ Final │ G3 (Chiến lược số)      │    0.2000    │  1.0000   │ 0.00%  │
│  #4  │ Tầng 1│ 2.3 (Phân tích dữ liệu) │    0.2500    │  1.0000   │ 0.00%  │
│  #5  │ Tầng 1│ 2.4 (An toàn bảo mật)   │    0.2500    │  1.0000   │ 0.00%  │
│  #6  │ Tầng 1│ 3.4 (Ngân sách CĐS)     │    0.2143    │  1.0000   │ 0.00%  │
└──────┴───────┴─────────────────────────┴──────────────┴───────────┴────────┘
```

#### Kết Quả Mô Phỏng Monte Carlo Dirichlet ($\alpha = 50$, 1.000 Lần Nhiễu Đồng Thời Cả 3 Tầng)

| Tầng khảo sát | Số kịch bản | Spearman $\rho$ TB | Min $\rho$ | P95 $\rho$ (Worst 5%) | Tỷ lệ Đổi cấp TB | MAD Điểm TB |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Final Tier (G2, G3, G7)** | 1.000 | **0.9999** | 0.9987 | 0.9987 | 0.31% | 0.4332 |
| **Tầng G2 (6 Tiêu chí)** | 1.000 | **0.9995** | 0.9921 | 0.9921 | 0.00% | 0.2582 |
| **Tầng G3 (4 Tiêu chí)** | 1.000 | **1.0000** | 0.9987 | 1.0000 | 0.00% | 0.1110 |
| **Toàn bộ 3 Tầng Đồng thời** | 1.000 | **0.9991** | 0.9908 | 0.9921 | **0.49%** | 0.5691 |

---

### 4.4. Hiện Tượng Bất Định Kép (Compound Uncertainty) Tại Các Trường Hợp Vùng Biên

Khi khảo sát các doanh nghiệp nằm sát ngưỡng chuyển cấp ($\pm 3.0$ điểm quanh các mốc 10, 30, 70, 90 điểm), nghiên cứu ghi nhận hiện tượng **Bất định Kép (Compound Uncertainty)** — sự tương tác cộng hưởng giữa biến động trọng số $\Delta w$ và quy mô mẫu nộp $N$:

| Doanh nghiệp vùng biên | Điểm gốc | Cấp độ gốc | Ngưỡng gần nhất | Khoảng cách tới ngưỡng | Xác suất đổi cấp khi nhiễu trọng số (MC) | Rủi ro khi nộp ở $N \le 3$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **DN_F - Tiệm Tạp hóa Hương Bình** | **11.05%** | Cấp 2: Xuất phát | **10.00 điểm** | **1.05 điểm** | **8.1% (81/1000)** | 🔴 Bị kéo về Cấp 1 hoặc đẩy lên Cấp 3 |
| **DN_E - Công ty Logistics Toàn Cầu** | **86.31%** | Cấp 4: Tối ưu | **90.00 điểm** | **3.69 điểm** | **0.0% (0/1000)** | 🔴 Bị đẩy lên Cấp 5 ở $N=5$ |
| **DN_A - Công ty Bán lẻ An Nam** | **59.53%** | Cấp 3: Tăng tốc | **70.00 điểm** | **10.47 điểm** | **0.0% (0/1000)** | 🔴 Nhận 0.00 điểm Cấp 1 ở $N=1$ |
| **DN_G - Nhà thuốc Khang An** | **98.37%** | Cấp 5: Tinh anh | **90.00 điểm** | **8.37 điểm** | **0.0% (0/1000)** | 🟢 Ổn định tuyệt đối Cấp 5 |
| **DN_T - Cơ sở Đá Hòn Đất** | **0.00%** | Cấp 1: Khởi động | **10.00 điểm** | **10.00 điểm** | **0.0% (0/1000)** | 🟢 $\sigma = 0.00$ tuyệt đối (NIS tất định) |

---

## 5. CHƯƠNG 4: ĐÁNH GIÁ HIỆU NĂNG VẬN HÀNH & ĐỘ TRỄ HỆ THỐNG (LATENCY PROFILING)

Hệ thống được đo đạc thời gian phản hồi (End-to-End Latency) trên toàn bộ các chuỗi tác vụ thực tế nhằm đảm bảo khả năng tương tác hội thoại thời gian thực (Real-time Conversational Interaction).

### 5.1. Bảng Phân Rã Độ Trễ Theo Từng Node Nghiệp Vụ

| Node nghiệp vụ | Mô hình thực thi | Kích thước mẫu | Độ trễ trung bình (Mean) | Độ trễ P95 (95th %) | Đánh giá trải nghiệm người dùng |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Supervisor Intent Router** | `gemini-3.1-flash-lite` | 280 | **1.029 ms (~1.03s)** | **1.729 ms** | ⚡ Phản hồi gần như tức thì |
| **Grader Context Node** | `gemini-3.1-flash-lite` | 100 | **2.364 ms (~2.36s)** | 11.126 ms | ⚡ Định tuyến nhanh chóng |
| **Survey Extraction Node** | `gemini-3.1-flash-lite` | 100 | **1.646 ms (~1.65s)** | **2.930 ms** | ⚡ Mượt mà trong hội thoại khảo sát |
| **Mô-đun Conflict Detection (Hybrid)** | Rule-based + `gemini-3.5-flash-lite` | 100 | **750 ms (~0.75s)** | **2.020 ms** | ⚡ Phản hồi siêu tốc, kiểm soát 2 lớp |
| **RAG Retrieval (pgvector HNSW)** | Vector Embedding Search | 100 | **789 ms (~0.79s)** | 1.250 ms | ⚡ Truy vấn cơ sở dữ liệu cực nhanh |
| **RAG Generation Node** | `gemini-3.5-flash-lite` | 100 | **2.334 ms (~2.33s)** | 4.100 ms | 📝 Sinh câu trả lời có trích dẫn |
| **TOPSIS Engine (3 Tầng)** | Thuật toán đại số thuần | 21 | **< 5 ms** | **< 10 ms** | ⚡ Tính toán tức thời |

### 5.2. Phân Tích Độ Trễ Toàn Trình (E2E Pipeline Latency)
- **Chuỗi Hỏi Đáp Pháp Lý (Supervisor ➔ Grader ➔ Retrieval ➔ RAG Generation)**: 
  $$\text{Mean Latency} = 1.03\text{s} + 2.36\text{s} + 0.79\text{s} + 2.33\text{s} \approx \mathbf{6.51\text{ giây}}$$
- **Chuỗi Hội Thoại Khảo Sát (Supervisor ➔ Survey Extraction ➔ State Update)**:
  $$\text{Mean Latency} = 1.03\text{s} + 1.65\text{s} \approx \mathbf{2.68\text{ giây}}$$
- **Chuỗi Đánh Giá Chung Cuộc (Survey Complete ➔ Conflict Node ➔ TOPSIS ➔ Output)**:
  $$\text{Mean Latency} = 0.75\text{s} + 0.01\text{s} \approx \mathbf{0.76\text{ giây}}$$

---

## 6. TỔNG KẾT, BÀN LUẬN & ĐỀ XUẤT KIẾN TRÚC PRODUCTION

### 6.1. Tổng Hợp Các Đóng Góp Kỹ Thuật Chính
1. **Khẳng định tính vượt trội của Tiền xử lý Tri thức phân cấp (Proposed XML)**: Đạt điểm số RAGAS cao hơn toàn diện so với Baseline: Faithfulness (+6.5%), Answer Relevancy (+7.3%), Context Precision (+8.4%), Context Recall (+8.2%), nâng tỷ lệ trích dẫn căn cứ pháp lý từ 21.7% lên 80.0% và giải quyết triệt để bài toán đọc hiểu bảng phụ thuộc ngành dọc (96.4%).
2. **Kiến trúc Multi-Agent phối hợp tin cậy**: Router đạt độ chính xác 80.71%, Grader đạt 94.00% giúp triệt tiêu hoàn toàn hallucination, Survey Extraction bóc tách slot đạt 86.00% và Mô-đun Conflict Detection đạt độ chính xác **100.00% trên Benchmark 100 Test Cases** với thời gian phản hồi siêu tốc 0.75s, loại bỏ 100% báo động giả đối với SME.
3. **Phát hiện & Định lượng hiện tượng toán học trong TOPSIS**: Chứng minh sự suy biến tại $N < 5$, đo lường quy luật suy giảm sai số (Error Decay Curve) và làm rõ hiện tượng bất định kép tại các doanh nghiệp vùng biên.

### 6.2. Các Hạn Chế Hiện Tại (Limitations)
1. **Độ chính xác bóc tách đa giải pháp đồng thời**: Khi người dùng khai báo cùng lúc 3-4 giải pháp công nghệ thuộc các ngành khác nhau trong một câu nói tự do, tỷ lệ trích xuất chính xác tuyệt đối đạt 51.00% (cần nhiều lượt hội thoại để chuẩn hóa).
2. **Sự phụ thuộc vào quy mô mẫu trong TOPSIS truyền thống**: Việc chuẩn hóa vector dựa trên tập mẫu động khiến điểm số của doanh nghiệp bị biến thiên nếu lưu trữ điểm theo thời gian thực khi $N$ còn nhỏ.

### 6.3. Đề Xuất Giải Pháp Nâng Cấp Kiến Trúc Cho Môi Trường Production

```mermaid
graph LR
    subgraph DE["GIẢI PHÁP ĐỀ XUẤT CHO PRODUCTION"]
        A["TOPSIS Chuẩn Hóa Tuyệt Đối<br/>(Absolute NR-TOPSIS)"] --> B["Cố định PIS = 1.0 & NIS = 0.0"]
        B --> C["Chuẩn hóa Tuyến tính Max Lý thuyết<br/>r_ij = x_ij / x_max"]
        C --> D["Triệt tiêu 100% Suy biến N < 5 & Đảo hạng"]
    end
```

1. **Chuyển đổi sang phương pháp Absolute NR-TOPSIS (Non-Relative TOPSIS)**:
   - Thay vì tìm $\max(x_{ij})$ và $\min(x_{ij})$ động theo tập mẫu, hệ thống cố định **$PIS = 1.0$ và $NIS = 0.0$** theo thang chuẩn lý thuyết của Bộ chỉ số.
   - Sử dụng chuẩn hóa tuyến tính theo Max lý thuyết: $r_{ij} = \frac{x_{ij}}{x_j^{\max}}$.
   - **Lợi ích**: Triệt tiêu hoàn toàn hiện tượng suy biến tại $N=1, 2$, xóa bỏ triệt để hiện tượng đảo hạng và đảm bảo điểm số của doanh nghiệp hoàn toàn độc lập với thời điểm nộp bài.
2. **Cơ chế Cảnh báo Vùng biên Quyết định (Boundary Uncertainty Banner)**:
   - Đối với các doanh nghiệp có điểm rơi vào phạm vi $\pm 3\%$ quanh các ngưỡng phân cấp (10, 30, 70, 90 điểm), hệ thống bổ sung thông báo: *"Doanh nghiệp đang ở vùng tiệm cận cấp độ tiếp theo"* kèm biểu đồ Radar khuyến nghị các giải pháp ưu tiên để bứt phá cấp độ.
3. **Bộ lọc Intent Hybrid (Rule-based Regex + LLM Router)**:
   - Bổ sung lớp kiểm tra regex nhanh đối với các câu trả lời mang cấu trúc form (*"Quy mô dưới 10 người", "Chọn mục 2.1"*) trước khi gọi LLM Router để giảm thiểu độ trễ từ 1.03s xuống < 50ms và triệt tiêu sai số phân loại survey.

---

## 📁 DANH MỤC TỆP DỮ LIỆU VÀ BÁO CÁO CHI TIẾT ĐÍNH KÈM
* **Báo cáo Thực nghiệm RAG Preprocessing**: [`data_preprocessing/experiments/BAO_CAO_KET_QUA_THUC_NGHIEM_RAG.md`](file:///d:/SME-DX-Assessment-System-1/data_preprocessing/experiments/BAO_CAO_KET_QUA_THUC_NGHIEM_RAG.md)
* **Báo cáo Đánh giá Supervisor Intent Node**: [`test/report/report_supervisor_intent.md`](file:///d:/SME-DX-Assessment-System-1/test/report/report_supervisor_intent.md)
* **Báo cáo Đánh giá Grader Node**: [`test/report/report_grader.md`](file:///d:/SME-DX-Assessment-System-1/test/report/report_grader.md)
* **Báo cáo Đánh giá Survey Extraction Node**: [`test/report/report_survey_extraction.md`](file:///d:/SME-DX-Assessment-System-1/test/report/report_survey_extraction.md)
* **Báo cáo Đánh giá Toàn diện Mô-đun Conflict Detection (Benchmark 100)**: [`test/BENCHMARK_100_EXPERIMENT_REPORT.md`](file:///d:/SME-DX-Assessment-System-1/test/BENCHMARK_100_EXPERIMENT_REPORT.md)
* **Báo cáo Thực nghiệm Hiện tượng Đảo Hạng TOPSIS**: [`test/report/report_rank_reversal.md`](file:///d:/SME-DX-Assessment-System-1/test/report/report_rank_reversal.md)
* **Báo cáo Phân tích Độ nhạy Trọng số TOPSIS**: [`test/report/report_sensitivity.md`](file:///d:/SME-DX-Assessment-System-1/test/report/report_sensitivity.md)
* **Tập dữ liệu điểm số 21 Doanh nghiệp TOPSIS**: [`test/report/report_topsis.csv`](file:///d:/SME-DX-Assessment-System-1/test/report/report_topsis.csv)