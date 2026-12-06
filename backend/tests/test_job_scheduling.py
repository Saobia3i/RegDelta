from RegDelta_ops.db import admin_session
from RegDelta_ops.jobs import queue
from RegDelta_ops.models import Job


def test_draining_one_delayed_job_preserves_other_jobs_schedules(ids, monkeypatch):
    target_kind = "schedule-test-target"
    other_kind = "schedule-test-other"
    monkeypatch.setitem(queue.HANDLERS, target_kind, lambda _session, _job: {"done": True})
    with admin_session() as session:
        first = queue.enqueue(session, target_kind, ids["acme"], {}, delay_s=600)
        later = queue.enqueue(session, target_kind, ids["acme"], {}, delay_s=1200)
        other = queue.enqueue(session, other_kind, ids["acme"], {}, delay_s=1800)
        session.commit()
        scheduled = {job_id: session.get(Job, job_id).run_after for job_id in (later, other)}

    assert queue.claim([target_kind]) is None
    assert queue.run_pending(max_jobs=1, kinds=[target_kind], ignore_delay=True) == 1
    with admin_session() as session:
        completed = session.get(Job, first)
        assert completed.status == "succeeded"
        assert completed.result == {"done": True}
        for job_id, scheduled_at in scheduled.items():
            job = session.get(Job, job_id)
            assert job.status == "queued" and job.attempts == 0
            assert job.run_after == scheduled_at

    assert queue.claim([target_kind, other_kind]) is None
