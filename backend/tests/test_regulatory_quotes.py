import pytest
from RegDelta_ops.api.routers.regulatory import _exact_source_quote

PASSAGE = (
    "Within 48 hours, the security team must revoke production access after a departing employee "
    "leaves the organization and record the action in the offboarding log."
)


@pytest.mark.parametrize("quote", ["...", "—", "()", "?!", "\u200b"])
def test_non_content_quotes_cannot_be_used_as_regulatory_evidence(quote):
    page = "Editorial marks ( ) … — ?! and (...) appear in this reference. MFA is required."
    assert _exact_source_quote(quote, page) is None


def test_short_meaningful_quotes_can_still_be_verified():
    assert _exact_source_quote("MFA is required.", "The access policy says: MFA is required.") == "MFA is required."


@pytest.mark.parametrize(("before", "after"), [("48", "24"), ("must", "may")])
def test_quote_repair_does_not_silently_change_deadlines_or_obligations(before, after):
    assert _exact_source_quote(PASSAGE.replace(before, after), PASSAGE) is None


def test_harmless_near_verbatim_typo_can_still_be_aligned():
    assert _exact_source_quote(PASSAGE.replace("security", "securty"), PASSAGE) == PASSAGE
