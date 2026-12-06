def test_assurance_import_reports_ambiguous_framework_references(api):
    engagement = api.engagement("acme", ["SOC2"])
    url = f"/v1/engagements/{engagement['id']}"
    rows = (
        b"Control Ref,Test Date,Samples Tested,Deviations\n"
        b"CC1.4,2026-06-13,15,0\n"
        b"TC-HR-02,2026-06-13,16,0\n"
    )
    upload = {"file": ("test-log.csv", rows, "text/csv")}
    preview = api.ok("expert", "POST", f"{url}/import", params={"kind": "tests"}, files=upload)
    warning, = preview["warnings"]
    assert "Row 2" in warning and "CC1.4" in warning
    assert "TC-HR-01, TC-HR-02" in warning
    assert "uses TC-HR-01" in warning
    assert [(item["control"], item["samples"]) for item in preview["preview"]] == [("TC-HR-01", 15), ("TC-HR-02", 16)]

    result = api.ok("expert", "POST", f"{url}/import", params={"kind": "tests", "apply": "true"}, files=upload)
    assert result["warnings"] == preview["warnings"]
    assert result["tests_created"] == 2
    assert {item["samples"]: item["control"] for item in api.ok("lead", "GET", f"{url}/tests")} == {
        15: "TC-HR-01", 16: "TC-HR-02",
    }
