def test_recorded_control_test_requires_at_least_one_sample(api):
    engagement = api.engagement("acme", ["SOC2"])
    url = f"/v1/engagements/{engagement['id']}"
    control = api.ok("lead", "GET", f"{url}/controls")[0]
    response = api("expert", "POST", f"{url}/tests", json={
        "engagement_control_id": control["id"], "test_date": "2026-06-13", "samples_tested": 0, "deviations": 0,
    })
    assert response.status_code == 422
    assert "at least one sample" in response.json()["detail"]
    assert api.ok("lead", "GET", f"{url}/tests") == []


def test_import_skips_unusable_sample_counts_and_records_valid_row(api):
    engagement = api.engagement("acme", ["SOC2"])
    url = f"/v1/engagements/{engagement['id']}"
    csv = (
        b"Control Ref,Test Date,Samples Tested,Deviations\n"
        b"TC-AC-02,2026-06-13,0,0\n"
        b"TC-AC-02,2026-06-13,,0\n"
        b"TC-AC-02,2026-06-13,15,-1\n"
        b"TC-AC-02,2026-06-13,15,0\n"
    )
    upload = {"file": ("test-log.csv", csv, "text/csv")}
    preview = api.ok("expert", "POST", f"{url}/import", params={"kind": "tests"}, files=upload)
    assert [item["row"] for item in preview["invalid"]] == [2, 3, 4]
    assert [item["samples"] for item in preview["preview"]] == [15]

    result = api.ok("expert", "POST", f"{url}/import", params={"kind": "tests", "apply": "true"}, files=upload)
    assert result["invalid"] == preview["invalid"]
    assert result["tests_created"] == 1
    persisted, = api.ok("lead", "GET", f"{url}/tests")
    assert persisted["samples"] == 15 and persisted["result"] == "pass"
