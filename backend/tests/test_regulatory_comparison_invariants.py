"""Coverage for threshold-aware assignment and comparison output invariants."""
import pytest
from RegDelta_ops.services.regulatory_compare import MATCH_THRESHOLD, _eligible_matches, compare_frameworks


@pytest.mark.parametrize("scores,expected_pairs", [
    ([[1.0, 0.75], [0.75, 0.59]], {(0, 1), (1, 0)}),
    ([[0.85, 0.30], [0.95, 0.59], [0.74, 0.73]], {(1, 0), (2, 1)}),
    ([[0.95, 0.59, 0.85], [0.83, 0.63, 0.1]], {(0, 2), (1, 0)}),
    ([[0.59, 0.30], [0.30, 0.59]], set()),
    ([[0.60, 0.59], [0.59, 0.60]], {(0, 0), (1, 1)}),
    ([[1.0], [0.99], [0.75]], {(0, 0)}),
    ([[0.60, 0.73, 0.85]], {(0, 2)}),
    ([[0.2, 0.2, 0.55], [0.2, 0.60, 0.70]], {(1, 1)}),
    ([[], []], set()),
    ([], set()),
])
def test_assignment_adds_eligible_pairs_and_preserves_matches_on_equal_coverage(scores, expected_pairs):
    pairs = _eligible_matches(scores)

    assert len(pairs) == len(expected_pairs)
    assert set(pairs) == expected_pairs
    assert len({row for row, _ in pairs}) == len(pairs)
    assert len({column for _, column in pairs}) == len(pairs)
    assert all(scores[row][column] >= MATCH_THRESHOLD for row, column in pairs)


@pytest.mark.parametrize("reverse_old,reverse_new", [(False, False), (False, True), (True, False), (True, True)])
def test_comparison_inventory_and_metrics_use_uploaded_sections(reverse_old, reverse_new):
    dataset = {
        "frameworkSubcategories": {
            "csf11": [
                {"id": "ACCESS", "text": "Audit elevated accounts quarterly"},
                {"id": "LEGACY", "text": "Retire legacy tape storage"},
                {"id": "RECOVERY-1", "text": "Exercise incident recovery procedures"},
            ],
            "csf20": [{"id": "BUNDLED", "text": "Bundled source only"}],
        },
        "olirRelationships": [
            {"csf11Id": "ACCESS", "csf20Id": "ACCESS"},
            {"csf11Id": "RECOVERY-1", "csf20Id": "RECOVERY-2"},
            {"csf11Id": "LEGACY", "csf20Id": "BUNDLED"},
        ],
    }
    uploaded = [
        {"id": "ACCESS", "text": "Audit elevated accounts quarterly"},
        {"id": "RECOVERY-2", "text": "Exercise incident recovery procedures"},
        {"id": "SUPPLIERS", "text": "Assess supplier dependencies"},
    ]
    expected_order = compare_frameworks(dataset, uploaded)
    if reverse_old:
        dataset["frameworkSubcategories"]["csf11"].reverse()
    if reverse_new:
        uploaded.reverse()

    result = compare_frameworks(dataset, uploaded)

    assert result == expected_order
    assert result["counts"] == {"unchanged": 1, "renumbered": 1, "removed": 1, "added": 1}
    assert sorted(section["id"] for item in result["changes"] for section in item["old_sections"]) == [
        "ACCESS", "LEGACY", "RECOVERY-1",
    ]
    assert sorted(section["id"] for item in result["changes"] for section in item["new_sections"]) == [
        "ACCESS", "RECOVERY-2", "SUPPLIERS",
    ]
    assert result["metrics"]["true_positive"] == result["metrics"]["gold_relationships"] == 2
    assert result["metrics"]["false_positive"] == result["metrics"]["false_negative"] == 0
    assert result["metrics"]["precision"] == result["metrics"]["recall"] == 1.0


def test_comparison_keeps_the_strongest_combination_of_eligible_pairs():
    shared = "audit backup classify detect encrypt filter govern harden inspect join"
    alpha = "label monitor notify observe patch"
    beta = "query recover segment track update"
    dataset = {"frameworkSubcategories": {
        "csf11": [
            {"id": "OLD-1", "text": f"{shared} {alpha} {beta}"},
            {"id": "OLD-2", "text": f"{shared} {alpha} verify bind check document execute"},
        ],
        "csf20": [
            {"id": "NEW-1", "text": f"{shared} {alpha} {beta}"},
            {"id": "NEW-2", "text": f"{shared} {beta} verify fail grant index log"},
        ],
    }}

    result = compare_frameworks(dataset)

    assert result["counts"] == {"unclear": 2}
    assert {
        (item["old_sections"][0]["id"], item["new_sections"][0]["id"], item["similarity"])
        for item in result["changes"]
    } == {("OLD-1", "NEW-2", 0.75), ("OLD-2", "NEW-1", 0.75)}
