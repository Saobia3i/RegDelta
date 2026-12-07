"""Exercise document extraction and source-bound citation verification."""
from io import BytesIO

import pytest
from fastapi import HTTPException, UploadFile
from pypdf import PdfReader, PdfWriter
from RegDelta_ops.api.routers import regulatory
from starlette.datastructures import Headers

from .conftest import make_pdf


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.mark.parametrize("quote,source,expected", [
    ("authorized access", "Disable unauthorized access.", None),
    ("audit log", "Preserve the audit logs.", None),
    ("approved", "Only unapproved devices are isolated.", None),
    ("access", "Review access, then revoke obsolete accounts.", "access"),
    ("audit log", "Preserve audit logs. Review each audit log.", "audit log"),
    ("8.1", "See section 18.1 for details.", None),
    ("required access", "Only prerequired access is covered.", None),
    ("Do not grant access.", "Do not grant access. Notify the owner.", "Do not grant access."),
    ("incident response", "Review <incident response> quarterly.", "incident response"),
    ("quarterly", "Review every QUARTERLY cycle.", None),
])
def test_quote_requires_source_word_boundaries(quote, source, expected):
    assert regulatory._exact_source_quote(quote, source) == expected


@pytest.mark.anyio
@pytest.mark.parametrize("filename,media_type,raw,code,message", [
    ("source.txt", "text/plain", b"", 400, "Choose a file"),
    ("source.md", "text/markdown", b" \r\n", 422, "empty"),
    ("source.txt", "text/plain", b"\xff", 422, "UTF-8"),
    ("source.pdf", "text/plain", b"Not a PDF", 415, "not a valid PDF"),
    ("source.bin", "application/pdf", b"Not a PDF", 415, "not a valid PDF"),
    ("source.pdf", "application/pdf", b"%PDF-1.7\ncorrupt", 422, "could not be parsed"),
    ("source.csv", "text/csv", b"field,value", 415, "Supported uploads"),
])
async def test_extract_rejects_unusable_uploads(filename, media_type, raw, code, message):
    file = UploadFile(BytesIO(raw), filename=filename, headers=Headers({"content-type": media_type}))

    with pytest.raises(HTTPException) as error:
        await regulatory._extract(file)

    assert error.value.status_code == code
    assert message in error.value.detail


@pytest.mark.anyio
async def test_pdf_content_is_detected_and_blank_page_keeps_original_numbering():
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    writer.add_page(PdfReader(BytesIO(make_pdf(["Review signed access records."]))).pages[0])
    stream = BytesIO()
    writer.write(stream)
    raw = stream.getvalue()

    pages, label, original = await regulatory._extract(UploadFile(BytesIO(raw), filename="source.bin"))

    assert pages == [{"page": 2, "text": "Review signed access records."}]
    assert label == "PDF"
    assert original == raw


@pytest.mark.anyio
@pytest.mark.parametrize("limit,raw,message", [
    ("MAX_BYTES", b"1234567890\n", "analysis limit"),
    ("MAX_CHARS", b"1234567890\n", "characters"),
])
async def test_extract_enforces_size_limits(monkeypatch, limit, raw, message):
    monkeypatch.setattr(regulatory, limit, 9)
    with pytest.raises(HTTPException) as error:
        await regulatory._extract(UploadFile(BytesIO(raw), filename="source.txt"))
    assert error.value.status_code == 413
    assert message in error.value.detail


@pytest.mark.parametrize("bad_citation,failed_pages,repair", [
    ({"page": 1, "quote": "A made-up requirement."}, [1], {"C2": 1}),
    ({"page": 2, "quote": "Retain access records."}, [2], {}),
    ({"page": True, "quote": "Retain access records."}, [], {}),
])
def test_unusable_citation_does_not_remove_separately_supported_draft(bad_citation, failed_pages, repair):
    pages = [{"page": 1, "text": "Retain access records."}]
    verified_citation = {"id": "C1", "page": 1, "quote": pages[0]["text"], "supports": "Retention"}
    draft = {
        "summary": "Retain records.",
        "bangla_summary": "রেকর্ড সংরক্ষণ করুন।",
        "summary_citation_ids": ["C1"],
        "needs_human_review": False,
        "key_actions": [
            {"action": "Keep records", "owner_suggestion": "IT", "citation_ids": ["C1"]},
            {"action": "Check the draft", "owner_suggestion": "IT", "citation_ids": ["C2"]},
        ],
        "citations": [verified_citation, {"id": "C2", "supports": "Review", **bad_citation}],
    }

    result, repairable = regulatory._verify_document_summary(draft, pages)

    assert result["summary"] == draft["summary"]
    assert result["bangla_summary"] == draft["bangla_summary"]
    assert result["citations"] == [verified_citation]
    assert result["key_actions"][0]["needs_human_review"] is False
    assert result["key_actions"][1]["needs_human_review"] is True
    assert result["key_actions"][1]["citation_ids"] == []
    assert result["key_actions"][1]["unverified_pages"] == failed_pages
    assert result["needs_human_review"] is True
    assert repairable == repair


@pytest.mark.anyio
@pytest.mark.parametrize("filename,media_type,label", [
    ("source.txt", "text/plain", "Text file"),
    ("source.md", "application/octet-stream", "Markdown text"),
    ("document", "text/markdown", "Markdown text"),
])
async def test_text_upload_normalizes_bom_and_crlf_without_changing_original_bytes(filename, media_type, label):
    raw = "\ufeffReview access.\r\nArchive logs.\r\n".encode()
    file = UploadFile(BytesIO(raw), filename=filename, headers=Headers({"content-type": media_type}))

    pages, actual_label, original = await regulatory._extract(file)

    assert pages == [{"page": 1, "text": "Review access.\nArchive logs."}]
    assert actual_label == label
    assert original == raw
