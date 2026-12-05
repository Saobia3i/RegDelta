from RegDelta_ops.services.regulatory_compare import compare_frameworks


def test_below_threshold_pairs_do_not_displace_an_eligible_match():
    result = compare_frameworks({"frameworkSubcategories": {
        "csf11": [
            {"id": "OLD-1", "text": "audit backup encrypt monitor respond"},
            {"id": "OLD-2", "text": "classify delete inventory restrict rotate"},
        ],
        "csf20": [
            {"id": "NEW-1", "text": "audit backup encrypt classify delete"},
            {"id": "NEW-2", "text": "audit backup draft share track"},
        ],
    }})

    paired, = [item for item in result["changes"] if item["old_sections"] and item["new_sections"]]
    assert [section["id"] for section in paired["old_sections"]] == ["OLD-1"]
    assert [section["id"] for section in paired["new_sections"]] == ["NEW-1"]
    assert paired["similarity"] == 0.60
    assert paired["change_type"] == "unclear"
    assert result["counts"] == {"unclear": 1, "removed": 1, "added": 1}
