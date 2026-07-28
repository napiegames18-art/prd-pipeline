import os
import uuid

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "prd_artifacts")


def export_pdf(html_content: str) -> tuple[bytes, str, bool]:
    """Returns (content, content_type, is_actual_pdf)."""
    try:
        from weasyprint import HTML
        pdf_bytes = HTML(string=html_content).write_pdf()
        if pdf_bytes and len(pdf_bytes) > 500:
            return pdf_bytes, "application/pdf", True
    except Exception:
        pass

    fallback_html = _wrap_html_fallback(html_content)
    return fallback_html.encode("utf-8"), "text/html", False


def _wrap_html_fallback(html_content: str) -> str:
    if "<html" in html_content.lower():
        return html_content
    return f"""<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>PRD Export</title></head>
<body style="max-width:800px;margin:2rem auto;font-family:system-ui;line-height:1.6">
<h1>PRD Document</h1>
{html_content}
</body></html>"""


def save_artifact(content: bytes, session_id: str, is_pdf: bool) -> str:
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    ext = "pdf" if is_pdf else "html"
    filename = f"prd-{session_id[:8]}.{ext}"
    filepath = os.path.join(ARTIFACTS_DIR, filename)
    with open(filepath, "wb") as f:
        f.write(content)
    return filename
