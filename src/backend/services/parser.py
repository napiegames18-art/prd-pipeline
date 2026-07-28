import io


def extract_text(content: bytes, filename: str) -> str:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext == "pdf":
        return _extract_pdf(content)
    elif ext in ("docx", "doc"):
        return _extract_docx(content)
    elif ext in ("pptx", "ppt"):
        return _extract_pptx(content)
    elif ext in ("txt", "md", "markdown"):
        return content.decode("utf-8", errors="replace")
    else:
        return content.decode("utf-8", errors="replace")


def _extract_pdf(content: bytes) -> str:
    try:
        import fitz
        doc = fitz.open(stream=content, filetype="pdf")
        text_parts = []
        for page in doc:
            text_parts.append(page.get_text())
        doc.close()
        return "\n\n".join(text_parts).strip()
    except Exception:
        return "[PDF content could not be extracted]"


def _extract_docx(content: bytes) -> str:
    try:
        from docx import Document
        doc = Document(io.BytesIO(content))
        return "\n\n".join([p.text for p in doc.paragraphs if p.text.strip()]).strip()
    except Exception:
        return "[DOCX content could not be extracted]"


def _extract_pptx(content: bytes) -> str:
    try:
        from pptx import Presentation
        prs = Presentation(io.BytesIO(content))
        slides_text = []
        for idx, slide in enumerate(prs.slides, 1):
            parts = []
            heading = None
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for para in shape.text_frame.paragraphs:
                        text = para.text.strip()
                        if not text:
                            continue
                        if heading is None and para.level == 0 and any(
                            run.font.bold for run in para.runs if run.font.bold is not None
                        ):
                            heading = text
                        parts.append(text)
                if shape.has_table:
                    for row in shape.table.rows:
                        cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                        if cells:
                            parts.append(" | ".join(cells))
            notes_text = ""
            if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
                notes_text = slide.notes_slide.notes_text_frame.text.strip()
            if notes_text:
                parts.append(f"[Speaker Notes] {notes_text}")
            if parts:
                label = f"--- Slide {idx}: {heading} ---" if heading else f"--- Slide {idx} ---"
                slides_text.append(label + "\n" + "\n".join(parts))
        return "\n\n".join(slides_text).strip() if slides_text else "[No text content found in presentation]"
    except Exception:
        return "[PPTX content could not be extracted]"
