import docx
import sys
import re

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

raw_doc = docx.Document('data_preprocessing/data/raw_data/1567_QD-BKHCN_663482.docx')
clean_doc = docx.Document('data_preprocessing/data/clean_data/1567_QD-BKHCN_663482.docx')

print("=== CÁC NGÀNH NGHỀ TRONG RAW_DATA PHỤ LỤC 3 ===")
found_pl3 = False
for p in raw_doc.paragraphs:
    t = p.text.strip()
    if "PHỤ LỤC 3" in t.upper() or "PHU LUC 3" in t.upper():
        found_pl3 = True
    if found_pl3 and re.match(r'^\d+\.\s+[A-ZÀ-Ỹ]', t):
        print("Raw:", t)

print("\n=== CÁC NGÀNH NGHỀ TRONG CLEAN_DATA PHỤ LỤC 3 ===")
found_pl3 = False
for p in clean_doc.paragraphs:
    t = p.text.strip()
    if "PHỤ LỤC 3" in t.upper() or "PHU LUC 3" in t.upper():
        found_pl3 = True
    if found_pl3 and re.match(r'^\d+\.\s+[A-ZÀ-Ỹ]', t):
        print("Clean:", t)
