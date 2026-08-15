import os
import re
import csv
import json
import unicodedata
import copy
from pathlib import Path
import docx

class LegalDocPreprocessor:
    def __init__(self, output_dir):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
        # Danh sách 25 ngành nghề kinh doanh chuyển đổi số chuẩn hóa
        self.INDUSTRIES = [
            "Bán lẻ", "Sắt thép", "Du lịch, lữ hành", "Ô tô – xe máy", "Sức khỏe, sắc đẹp",
            "Môi trường", "Vận tải hành khách", "Giáo dục đào tạo", "Lưu trú, khách sạn",
            "Bất động sản", "Dược phẩm", "Dịch vụ kế toán", "Ăn uống, nhà hàng", "Cao su",
            "Logistics", "Nông nghiệp", "Nhựa", "May mặc", "Gas - xăng dầu", "Thiết bị y tế",
            "Khoáng sản", "Thủy sản", "Bao bì", "Giấy", "Xây dựng"
        ]

        # Ánh xạ slug viết tắt trong thẻ <industry> sang tên ngành chuẩn hóa có dấu tiếng Việt
        self.INDUSTRY_MAPPING = {
            "ban_le": "Bán lẻ",
            "sat_thep": "Sắt thép",
            "du_lich_lu_hanh": "Du lịch, lữ hành",
            "o_to_xe_may": "Ô tô – xe máy",
            "suc_khoe_sac_dep": "Sức khỏe, sắc đẹp",
            "moi_truong": "Môi trường",
            "van_tai_hanh_khach": "Vận tải hành khách",
            "giao_duc_dao_tao": "Giáo dục đào tạo",
            "luu_tru_khach_san": "Lưu trú, khách sạn",
            "bat_dong_san": "Bất động sản",
            "duoc_pham": "Dược phẩm",
            "dich_vu_ke_toan": "Dịch vụ kế toán",
            "an_uong_nha_hang": "Ăn uống, nhà hàng",
            "cao_su": "Cao su",
            "logistics": "Logistics",
            "nong_nghiep": "Nông nghiệp",
            "nhua": "Nhựa",
            "may_mac": "May mặc",
            "gas_xang_dau": "Gas - xăng dầu",
            "thiet_bi_y_te": "Thiết bị y tế",
            "khoang_san": "Khoáng sản",
            "thuy_san": "Thủy sản",
            "bao_bi": "Bao bì",
            "giay": "Giấy",
            "xay_dung": "Xây dựng"
        }

    def normalize_vietnamese_text(self, text):
        """Chuẩn hóa văn bản tiếng Việt sang dạng Unicode NFC và làm sạch khoảng trắng."""
        if not text:
            return ""
        text = unicodedata.normalize('NFC', text)
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def strip_xml_tags(self, text):
        """
        Lọc sạch các thẻ định dạng thủ công và các cấu trúc phụ trợ ra khỏi văn bản thô
        để chatbot RAG đạt độ mạch lạc và tự nhiên cao nhất khi sinh câu trả lời.
        """
        if not text:
            return ""
        
        # 1. Loại bỏ các thẻ dangled của <industry> chứa tham số ngành dọc
        text = re.sub(r'<industry>\?[a-z0-9_]+</industry>', '', text, flags=re.IGNORECASE)
        text = re.sub(r'<industry>.*?</industry>', '', text, flags=re.IGNORECASE)
        
        # 2. Loại bỏ các dòng định vị dạng ?nhom_nganh
        text = re.sub(r'\?nhom_nganh\s*[^\n]*', '', text, flags=re.IGNORECASE)
        text = re.sub(r'\?[a-z0-9_]+', '', text, flags=re.IGNORECASE)
        
        # 3. Loại bỏ cấu trúc số thứ tự và tên phụ lục dạng @No#Tên# bên trong các thẻ vùng
        text = re.sub(r'@[^#]+#[^#]+#', '', text)
        
        # 4. Loại bỏ tất cả các thẻ tag XML đóng mở tự dán khác
        text = re.sub(r'</?(chinhvan|cancu|noinhan|phuluc|bieumau|bang|sme|lse|industry)>', '', text, flags=re.IGNORECASE)
        
        # 5. Làm sạch khoảng trắng dư thừa sau xử lý chuỗi
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def csv_to_markdown(self, csv_text):
        """Chuyển đổi văn bản định dạng CSV bên trong khối <bang> sang bảng Markdown chuẩn."""
        lines = [line.strip() for line in csv_text.strip().split('\n') if line.strip()]
        if not lines:
            return ""
            
        first_line = lines[0]
        delimiter = ','
        if '\t' in first_line:
            delimiter = '\t'
        elif ';' in first_line:
            delimiter = ';'
            
        markdown_lines = []
        try:
            reader = csv.reader(lines, delimiter=delimiter)
            for i, row in enumerate(reader):
                if not row:
                    continue
                row_data = [cell.strip().replace("|", "\\|") for cell in row]
                markdown_lines.append("| " + " | ".join(row_data) + " |")
                if i == 0:
                    separator = "| " + " | ".join(["---"] * len(row_data)) + " |"
                    markdown_lines.append(separator)
            return "\n".join(markdown_lines)
        except Exception as e:
            # Fallback nếu dòng dữ liệu không đồng đều cột
            markdown_lines = []
            for i, line in enumerate(lines):
                parts = [p.strip().replace("|", "\\|") for p in line.split(delimiter)]
                markdown_lines.append("| " + " | ".join(parts) + " |")
                if i == 0:
                    separator = "| " + " | ".join(["---"] * len(parts)) + " |"
                    markdown_lines.append(separator)
            return "\n".join(markdown_lines)

    def load_csv_metadata(self, csv_path):
        """Đọc tệp Danh_muc.csv để xây dựng kho siêu dữ liệu chính xác tuyệt đối."""
        metadata_map = {}
        csv_file = Path(csv_path)
        
        if not csv_file.exists():
            print(f"❌ Lỗi nghiêm trọng: Không tìm thấy tệp danh mục cấu trúc bắt buộc '{csv_path}'.")
            return metadata_map

        try:
            with open(csv_file, mode='r', encoding='utf-8-sig') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    file_name = row.get('Tên tệp', '').strip()
                    if file_name:
                        metadata_map[file_name] = {
                            "doc_id": row.get('Số hiệu', '').strip(),
                            "doc_title": row.get('Tiêu đề', '').strip(),
                            "issue_date": row.get('Ngày ban hành', '').strip(),
                            "doc_type": row.get('Loại văn bản', '').strip(),
                            "effective_date": row.get('Ngày có hiệu lực', '').strip(),
                            "expiration_date": row.get('Ngày hết hiệu lực', '').strip(),
                            "publisher": row.get('Cơ quan ban hành', '').strip(),
                            "signer": row.get('Người ký', '').strip(),
                            "signer_title": row.get('Chức danh', '').strip(),
                            "scope": row.get('Phạm vi', '').strip(),
                            "summary": row.get('Tóm tắt nội dung', '').strip(),
                            "effective_status": row.get('Tình trạng hiệu lực', '').strip(),
                            "source": row.get('Nguồn', '').strip()
                        }
            print(f"✅ Tải thành công siêu dữ liệu cho {len(metadata_map)} văn bản từ danh mục CSV.")
        except Exception as e:
            print(f"❌ Lỗi khi đọc tệp danh mục CSV: {str(e)}")
            
        return metadata_map

    def read_docx_raw_elements(self, file_path):
        """Đọc tuần tự toàn bộ thành phần tài liệu để giữ nguyên cấu trúc phân cấp."""
        doc = docx.Document(file_path)
        elements = []
        
        for element in doc.element.body:
            if element.tag.endswith('p'): # Paragraph
                p = docx.text.paragraph.Paragraph(element, doc)
                text = p.text.strip()
                style_name = ""
                try:
                    if p.style and p.style.name:
                        style_name = p.style.name
                except Exception:
                    pass
                elements.append({"type": "paragraph", "text": text, "style": style_name})
            elif element.tag.endswith('tbl'): # Table Object
                t = docx.table.Table(element, doc)
                elements.append({"type": "table_obj", "table_obj": t})
                    
        return elements

    def _convert_table_to_markdown_chunks(self, table, max_rows=15):
        """Chuyển đổi bảng biểu (Table) sang danh sách các khối Markdown, tự lặp lại Header."""
        if len(table.rows) == 0:
            return []
            
        header_row = []
        for cell in table.rows[0].cells:
            cell_text = self.normalize_vietnamese_text(cell.text).replace("|", "\\|")
            header_row.append(cell_text)
            
        header_md = "| " + " | ".join(header_row) + " |"
        separator_md = "| " + " | ".join(["---"] * len(header_row)) + " |"
        
        chunks_md = []
        current_rows = []
        
        for i in range(1, len(table.rows)):
            row_cells = []
            for cell in table.rows[i].cells:
                row_cells.append(self.normalize_vietnamese_text(cell.text).replace("|", "\\|"))
            row_md = "| " + " | ".join(row_cells) + " |"
            current_rows.append(row_md)
            
            if len(current_rows) >= max_rows:
                chunk_text = header_md + "\n" + separator_md + "\n" + "\n".join(current_rows)
                chunks_md.append(chunk_text)
                current_rows = []
                
        if current_rows:
            chunk_text = header_md + "\n" + separator_md + "\n" + "\n".join(current_rows)
            chunks_md.append(chunk_text)
            
        if not chunks_md and len(table.rows) > 0:
            chunks_md.append(header_md + "\n" + separator_md)
            
        return chunks_md

    def parse_tags_and_update_state(self, text, state):
        """Bóc tách XML tag thủ công và cập nhật trạng thái hoạt động của máy RAG."""
        text_lower = text.lower()
        
        # 1. Nhận dạng phân vùng tài liệu
        if "<chinhvan>" in text_lower:
            state["doc_zone"] = "Chính văn"
        if "<cancu>" in text_lower:
            state["doc_zone"] = "Căn cứ pháp lý"
        if "<noinhan>" in text_lower:
            state["doc_zone"] = "Nơi nhận"

        # Phân vùng phụ lục nâng cao
        phuluc_match = re.search(r'<phuluc>\s*@([^#]+)#([^#]+)#', text, re.IGNORECASE)
        if phuluc_match:
            no_val = phuluc_match.group(1).strip()
            name_val = phuluc_match.group(2).strip()
            state["doc_zone"] = f"Phụ lục {no_val}"
            state["h1"] = name_val
            state["h2"], state["h3"] = "", ""
            state["active_heading"] = name_val
        elif "<phuluc>" in text_lower:
            state["doc_zone"] = "Phụ lục"

        # Phân vùng biểu mẫu nâng cao
        bieumau_match = re.search(r'<bieumau>\s*@([^#]+)#([^#]+)#', text, re.IGNORECASE)
        if bieumau_match:
            no_val = bieumau_match.group(1).strip()
            name_val = bieumau_match.group(2).strip()
            state["doc_zone"] = f"Biểu mẫu {no_val}"
            state["h1"] = name_val
            state["h2"], state["h3"] = "", ""
            state["active_heading"] = name_val
        elif "<bieumau>" in text_lower:
            state["doc_zone"] = "Biểu mẫu"

        # Trả vùng trạng thái về Chính văn nếu gặp thẻ đóng vùng lớn
        if any(tag in text_lower for tag in ["</phuluc>", "</bieumau>", "</cancu>", "</noinhan>", "</chinhvan>"]):
            state["doc_zone"] = "Chính văn"

        # 2. Nhận dạng đối tượng áp dụng
        if "<sme>" in text_lower:
            state["target_audience"] = "SME"
        if "</sme>" in text_lower:
            state["target_audience"] = "Mọi đối tượng"
        if "<lse>" in text_lower:
            state["target_audience"] = "Doanh nghiệp lớn"
        if "</lse>" in text_lower:
            state["target_audience"] = "Mọi đối tượng"

        # 3. Nhận dạng ngành dọc từ thẻ <industry>?nhom_nganh </industry>
        ind_match = re.search(r'<industry>\s*\?([a-z0-9_]+)', text, re.IGNORECASE)
        if ind_match:
            slug = ind_match.group(1).lower().strip()
            state["industry"] = self.INDUSTRY_MAPPING.get(slug, "Chung")
        elif "</industry>" in text_lower:
            state["industry"] = "Chung"

        # Trả về text đã dọn sạch XML tag và state hiện thời
        clean_text = self.strip_xml_tags(text)
        return clean_text, state

    def _create_chunk_object_from_text(self, metadata, doc_title, state, heading, raw_article_text):
        """Đóng gói siêu dữ liệu chi tiết kèm chuỗi ký tự RAG kế thừa toàn bộ ngữ cảnh gốc tinh gọn."""
        
        # Xây dựng Đường dẫn phân cấp (hierarchy_path) sạch đẹp, lọc các nhãn rỗng và dọn sạch XML tag
        path_parts = [doc_title]
        if state["doc_zone"]:
            path_parts.append(state["doc_zone"])
        if state["h1"]:
            path_parts.append(state["h1"])
        if state["h2"]:
            path_parts.append(state["h2"])
        if state["h3"] and state["h3"] != heading:
            path_parts.append(state["h3"])
        
        # Nếu tiêu đề điều khoản không trùng lắp, gộp vào nút cuối
        clean_heading = self.strip_xml_tags(heading)
        clean_path_parts = [self.strip_xml_tags(p) for p in path_parts if p]
        if clean_heading and clean_heading not in clean_path_parts:
            clean_path_parts.append(clean_heading)
            
        hierarchy_path = " > ".join(clean_path_parts)

        # Định dạng chuỗi Context Header ở đầu Chunk phục vụ mô hình Embedding
        contextualized_text = (
            f"VĂN BẢN PHÁP LÝ: {self.strip_xml_tags(doc_title)}\n"
            f"SỐ HIỆU: {metadata.get('doc_id')}\n"
            f"CƠ QUAN BAN HÀNH: {metadata.get('publisher')} | NGƯỜI KÝ: {metadata.get('signer')} ({metadata.get('signer_title')})\n"
            f"PHẠM VI: {metadata.get('scope')} | TRẠNG THÁI HIỆU LỰC (THÁNG 8/2026): {metadata.get('effective_status')}\n"
            f"ĐƯỜNG DẪN PHÂN CẤP: {hierarchy_path}\n"
            f"ĐỐI TƯỢNG ÁP DỤNG: {state['target_audience']}\n"
            f"LĨNH VỰC/NGÀNH NGHỀ: {state['industry']}\n"
            f"NỘI DUNG CHI TIẾT:\n"
            f"--------------------------------------------------\n"
            f"{raw_article_text}"
        )

        return {
            "doc_id": metadata.get("doc_id"),
            "doc_title": self.strip_xml_tags(doc_title),
            "doc_type": metadata.get("doc_type"),
            "publisher": metadata.get("publisher"),
            "signer": metadata.get("signer"),
            "signer_title": metadata.get("signer_title"),
            "effective_date": metadata.get("effective_date"),
            "expiration_date": metadata.get("expiration_date"),
            "effective_status": metadata.get("effective_status"),
            "scope": metadata.get("scope"),
            "summary": metadata.get("summary"),
            "source": metadata.get("source"),
            "hierarchy_path": hierarchy_path,
            "target_audience": state['target_audience'],
            "industry_domain": state['industry'],
            "doc_zone": state['doc_zone'],
            "article": clean_heading,
            "chunk_text": contextualized_text,
            "raw_article_text": raw_article_text
        }

    def _flush_batch(self, metadata, doc_title, state, batch_elements):
        """Đóng gói nội dung và chia mảnh an toàn theo ngân sách từ vựng."""
        if not batch_elements:
            return []
            
        heading = state["active_heading"] if state["active_heading"] else "Nội dung"
        chunks = []
        current_batch_text_blocks = []
        current_word_count = 0
        max_words_per_chunk = 1000  # Ngân sách khoảng 800 tokens tiếng Việt chặt chẽ
        
        part_idx = 1
        
        for elem in batch_elements:
            text = elem["text"]
            words = len(text.split())
            
            if current_batch_text_blocks and (current_word_count + words > max_words_per_chunk):
                batch_title = f"{heading} (Phần {part_idx})" if part_idx > 1 else heading
                chunks.append(self._create_chunk_object_from_text(
                    metadata, doc_title, state, batch_title, "\n".join(current_batch_text_blocks)
                ))
                part_idx += 1
                current_batch_text_blocks = [text]
                current_word_count = words
            else:
                current_batch_text_blocks.append(text)
                current_word_count += words
                
        if current_batch_text_blocks:
            batch_title = f"{heading} (Phần {part_idx})" if part_idx > 1 else heading
            chunks.append(self._create_chunk_object_from_text(
                metadata, doc_title, state, batch_title, "\n".join(current_batch_text_blocks)
            ))
            
        return chunks

    def segment_document(self, elements, metadata):
        """
        Băm tài liệu thông minh theo mô hình Máy trạng thái tuần tự kết hợp thẻ XML thủ công.
        Tận dụng triệt để định vị Heading và các thẻ do người dùng tự dán.
        """
        chunks = []
        doc_title = metadata.get("doc_title", "Văn bản chưa đặt tên")
        
        # State lưu trữ ngữ cảnh toàn hệ thống RAG
        state = {
            "doc_zone": "Chính văn",
            "target_audience": "Mọi đối tượng",
            "industry": "Chung",
            "h1": "",
            "h2": "",
            "h3": "",
            "active_heading": "Nội dung tổng quan"
        }
        
        accumulated_elements = []
        inside_bang_text = False
        bang_text_buffer = []
        
        for elem in elements:
            elem_type = elem["type"]

            if elem_type == "paragraph":
                text = elem["text"]
                clean_text = self.normalize_vietnamese_text(text)
                if not clean_text:
                    continue

                # 1. XỬ LÝ KHỐI BẢNG THÔ <bang> </bang>
                if "<bang>" in clean_text.lower():
                    inside_bang_text = True
                    bang_text_buffer = []
                    continue
                if "</bang>" in clean_text.lower():
                    inside_bang_text = False
                    csv_raw_text = "\n".join(bang_text_buffer)
                    md_table_text = self.csv_to_markdown(csv_raw_text)
                    if md_table_text:
                        # Flush batch văn bản hiện tại trước khi chèn bảng cô lập
                        if accumulated_elements:
                            chunks.extend(self._flush_batch(metadata, doc_title, state, accumulated_elements))
                            accumulated_elements = []
                        # Tạo chunk bảng thô trực tiếp
                        table_title = f"{state['active_heading']} - Bảng dữ liệu thô"
                        chunks.append(self._create_chunk_object_from_text(
                            metadata, doc_title, state, table_title, md_table_text
                        ))
                    bang_text_buffer = []
                    continue

                if inside_bang_text:
                    bang_text_buffer.append(clean_text)
                    continue

                # 2. KIỂM TRA CHUYỂN TRẠNG THÁI VÙNG XML
                prev_zone = state["doc_zone"]
                prev_audience = state["target_audience"]
                prev_industry = state["industry"]

                # Tiến hành phân tích thẻ và cập nhật state RAG
                clean_text, state = self.parse_tags_and_update_state(clean_text, state)

                # Kiểm tra xem có bất kỳ sự thay đổi trạng thái lõi nào không
                state_changed = (
                    state["doc_zone"] != prev_zone or
                    state["target_audience"] != prev_audience or
                    state["industry"] != prev_industry
                )

                # Nếu trạng thái chuyển giao (ví dụ: nhảy từ Chung sang Sắt thép) -> xuất gói dữ liệu cũ lập tức
                if state_changed:
                    if accumulated_elements:
                        chunks.extend(self._flush_batch(metadata, doc_title, {
                            "doc_zone": prev_zone,
                            "target_audience": prev_audience,
                            "industry": prev_industry,
                            "h1": state["h1"],
                            "h2": state["h2"],
                            "h3": state["h3"],
                            "active_heading": state["active_heading"]
                        }, accumulated_elements))
                        accumulated_elements = []

                # Nếu dòng chỉ chứa duy nhất thẻ XML chuyển trạng thái, bỏ qua không đẩy vào nội dung thô
                if not clean_text:
                    continue

                # 3. KIỂM TRA PHÂN PHÂN CẤP HEADING CHUẨN TỪ STYLE MS WORD
                style_name = elem.get("style", "").lower()
                is_h1 = "heading 1" in style_name
                is_h2 = "heading 2" in style_name
                is_h3 = "heading 3" in style_name

                if is_h1 or is_h2 or is_h3:
                    # Flush batch cũ thuộc tiêu đề cha cũ
                    if accumulated_elements:
                        chunks.extend(self._flush_batch(metadata, doc_title, state, accumulated_elements))
                        accumulated_elements = []

                    # Đồng bộ hóa cây tiêu đề phân tầng chính xác
                    if is_h1:
                        state["h1"] = clean_text
                        state["h2"], state["h3"] = "", ""
                        state["active_heading"] = state["h1"]
                    elif is_h2:
                        state["h2"] = clean_text
                        state["h3"] = ""
                        state["active_heading"] = state["h2"]
                    elif is_h3:
                        state["h3"] = clean_text
                        state["active_heading"] = state["h3"]

                    # Bản thân dòng tiêu đề được chèn làm câu mở đầu của batch mới để giữ ngữ cảnh liền mạch
                    accumulated_elements.append({"type": "paragraph", "text": clean_text})
                else:
                    accumulated_elements.append({"type": "paragraph", "text": clean_text})

            elif elem_type == "table_obj":
                # Gặp bảng biểu thực tế từ Word (docx Table) -> Đóng gói batch chữ trước đó
                if accumulated_elements:
                    chunks.extend(self._flush_batch(metadata, doc_title, state, accumulated_elements))
                    accumulated_elements = []

                # Tiến hành phân mảnh bảng thành từng cụm tối đa 15 dòng lặp header
                table_chunks = self._convert_table_to_markdown_chunks(elem["table_obj"], max_rows=15)
                for t_idx, t_chunk in enumerate(table_chunks):
                    table_title = f"{state['active_heading']} - Bảng dữ liệu (Khối {t_idx + 1})"
                    chunks.append(self._create_chunk_object_from_text(
                        metadata, doc_title, state, table_title, t_chunk
                    ))

        # Xuất nốt mẩu dữ liệu tích lũy cuối cùng
        if accumulated_elements:
            chunks.extend(self._flush_batch(metadata, doc_title, state, accumulated_elements))

        return chunks

    def process_all_documents(self, input_dir, csv_path="Danh_muc.csv"):
        """Quét tất cả tệp .docx trong thư mục đầu vào, ánh xạ với CSV và kết xuất JSON."""
        input_path = Path(input_dir)
        all_chunks = []

        if not input_path.exists():
            print(f"❌ Thư mục đầu vào '{input_dir}' không tồn tại!")
            return

        # 1. Tải toàn bộ siêu dữ liệu từ tệp CSV danh mục
        csv_metadata = self.load_csv_metadata(csv_path)
        if not csv_metadata:
            print("❌ Lỗi: Danh mục CSV trống hoặc không thể tải dữ liệu. Dừng quá trình tiền xử lý.")
            return

        docx_files = list(input_path.glob("*.docx"))
        print(f"🔍 Tìm thấy {len(docx_files)} file .docx trong thư mục.")

        for docx_file in docx_files:
            filename = docx_file.name
            print(f"⏳ Đang băm dữ liệu kết hợp quét thẻ trạng thái cho tệp: {filename}...")
            
            try:
                metadata = csv_metadata.get(filename)
                
                # Đối chiếu tương đối
                if not metadata:
                    for k, v in csv_metadata.items():
                        if k.lower().strip() == filename.lower().strip():
                            metadata = v
                            break
                
                # Cơ chế kiểm soát nghiêm ngặt (Strict Rule enforcement)
                if not metadata:
                    print(f"  ❌ LỖI NGHIÊM TRỌNG: Tệp '{filename}' không tồn tại trong danh mục CSV. Bỏ qua tệp này để đảm bảo an toàn dữ liệu.")
                    continue
                
                # Đọc các phần tử thô (Paragraphs + Tables) kèm style name
                elements = self.read_docx_raw_elements(docx_file)
                
                # Phân tách văn bản dựa trên máy trạng thái thẻ XML & Word Styles
                chunks = self.segment_document(elements, metadata)
                all_chunks.extend(chunks)
                
                print(f"  👉 Xử lý thành công! Đã tạo ra {len(chunks)} chunks.")
            except Exception as e:
                print(f"  ❌ Gặp sự cố nghiêm trọng khi xử lý tệp '{filename}': {str(e)}")

        # Kết xuất kết quả cuối cùng ra file JSON sạch sẽ
        output_file = self.output_dir / "preprocessed_rag_data.json"
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(all_chunks, f, ensure_ascii=False, indent=4)

        print(f"\n==================================================")
        print(f"🎉 HOÀN THÀNH TIỀN XỬ LÝ DỮ LIỆU CHUẨN ĐỘC LẬP THẺ XML!")
        print(f"📁 Tổng số chunks được chuẩn bị cho Vector DB: {len(all_chunks)}")
        print(f"💾 File lưu trữ tại: {output_file.resolve()}")
        print(f"==================================================")

# --- KHỞI CHẠY THỬ NGHIỆM ---
if __name__ == "__main__":
    preprocessor = LegalDocPreprocessor(output_dir="../data/processed_data")
    preprocessor.process_all_documents(input_dir="../data/clean_data", csv_path="../data/Danh_muc.csv")