def test_import_reports_invalid_numbers_without_discarding_valid_tests(api):
    engagement = api.engagement("acme", ["SOC2"])
    url = f"/v1/engagements/{engagement['id']}"
    csv = (
        b"Control Ref,Test Date,Population,Samples Tested,Deviations\n"
        b"TC-AC-02,2026-06-13,n/a,15,0\n"
        b"TC-AC-02,2026-06-13,-4,15,0\n"
        b"TC-AC-02,2026-06-13,200,15.5,0\n"
        b"TC-AC-02,2026-06-13,200,15,0.5\n"
        b"TC-AC-02,2026-06-13,2147483648,15,0\n"
        b"TC-AC-02,2026-06-13,200,100001,0\n"
        b"TC-AC-02,2026-02-30,200,15,0\n"
        b"TC-AC-02,2026-06-13,200.0,15.0,0\n"
        b"TC-AC-02,,,16,0\n"
    )
    upload = {"file": ("test-log.csv", csv, "text/csv")}
    preview = api.ok("expert", "POST", f"{url}/import", params={"kind": "tests"}, files=upload)
    assert [item["row"] for item in preview["invalid"]] == [2, 3, 4, 5, 6, 7, 8]
    assert "test date" in preview["invalid"][-1]["issue"]
    assert [(item["population"], item["samples"]) for item in preview["preview"]] == [(200, 15), (None, 16)]

    applied = api.ok("expert", "POST", f"{url}/import", params={"kind": "tests", "apply": "true"}, files=upload)
    assert applied["invalid"] == preview["invalid"]
    assert applied["tests_created"] == 2
    persisted = api.ok("lead", "GET", f"{url}/tests")
    assert {item["samples"]: item["population"] for item in persisted} == {15: 200, 16: None}
