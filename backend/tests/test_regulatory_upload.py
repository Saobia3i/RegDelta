from io import BytesIO
from pathlib import Path

import pytest
from pypdf import PdfReader, PdfWriter

from .conftest import make_pdf


@pytest.mark.parametrize("duplicate_header", [None, "o P R.DS -01: Synthetic duplicate section."])
def test_framework_upload_rejects_duplicate_section_ids(api, duplicate_header):
    pdf = Path(__file__).resolve().parents[2] / "frontend/public/recording-input/NIST-CSF-2.0.pdf"
    raw = pdf.read_bytes()
    if duplicate_header:
        source = PdfReader(BytesIO(raw))
        tiers_index = next(
            i for i, page in enumerate(source.pages)
            if any(line.strip() == "Appendix B. CSF Tiers" for line in page.extract_text().splitlines())
        )
        writer = PdfWriter()
        writer.append(source)
        writer.insert_page(PdfReader(BytesIO(make_pdf([duplicate_header]))).pages[0], tiers_index)
        output = BytesIO()
        writer.write(output)
        raw = output.getvalue()

    response = api(
        "lead", "POST", "/v1/regulatory/compare-framework-upload",
        data={"tenant_id": str(api.ids["acme"])},
        files={"file": (pdf.name, raw, "application/pdf")},
    )
    if duplicate_header:
        assert response.status_code == 422
        assert "duplicate" in response.json()["detail"].lower()
        assert "PR.DS-01" in response.json()["detail"]
    else:
        assert response.status_code == 200
        payload = response.json()
        assert payload["input"]["parsed_sections"] == 106
        final_section, = (section for change in payload["changes"] for section in change["new_sections"]
                          if section["id"] == "RC.CO-04")
        assert final_section["text"] == "Public updates on incident recovery are shared using approved methods and messaging"
