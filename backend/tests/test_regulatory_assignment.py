import pytest
from RegDelta_ops.services.regulatory_compare import compare_frameworks


@pytest.mark.parametrize("extra_text", ["", " archival timestamp ownership workflow provenance incident tracking"])
def test_residual_match_requires_coverage_of_both_sections(extra_text):
    result = compare_frameworks({"frameworkSubcategories": {
        "csf11": [
            {"id": "OLD-1", "text": "audit backup encrypt monitor respond"},
            {"id": "OLD-2", "text": "classify delete inventory restrict rotate"},
        ],
        "csf20": [
            {"id": "NEW-1", "text": "audit backup encrypt classify delete" + extra_text},
            {"id": "NEW-2", "text": "audit backup draft share track"},
        ],
    }})

    pairs = [item for item in result["changes"] if item["old_sections"] and item["new_sections"]]
    if extra_text:
        assert not pairs
        assert result["counts"] == {"removed": 2, "added": 2}
        return

    paired, = pairs
    assert [section["id"] for section in paired["old_sections"]] == ["OLD-1"]
    assert [section["id"] for section in paired["new_sections"]] == ["NEW-1"]
    assert paired["similarity"] == 0.60
    assert paired["change_type"] == "unclear"
    assert result["counts"] == {"unclear": 1, "removed": 1, "added": 1}
