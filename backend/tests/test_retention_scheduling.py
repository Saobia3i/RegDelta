from datetime import datetime, timezone

from RegDelta_ops.db import admin_session
from RegDelta_ops.jobs import worker
from RegDelta_ops.models import Job
from sqlalchemy import select


def test_worker_restarts_share_a_retention_slot(monkeypatch):
    class Clock(datetime):
        hour = 1

        @classmethod
        def now(cls, tz=None):
            return datetime(2027, 2, 3, cls.hour, 1, tzinfo=timezone.utc)

    def stop_after_scheduling(_kinds):
        worker._stop = True
        return None

    monkeypatch.setattr(worker, "datetime", Clock)
    monkeypatch.setattr(worker, "_stop", False)
    monkeypatch.setattr(worker, "claim", stop_after_scheduling)
    monkeypatch.setattr(worker, "configure_logging", lambda: None)
    monkeypatch.setattr(worker.signal, "signal", lambda *_args: None)
    monkeypatch.setattr("sys.argv", ["worker", "--kinds", "retention_sweep", "--poll", "0"])
    for hour in (1, 4, 6):
        Clock.hour = hour
        worker._stop = False
        worker.main()

    with admin_session() as session:
        jobs = session.scalars(select(Job).where(Job.kind == "retention_sweep", Job.idempotency_key.like("sweep:2027-02-03%")))
        assert {job.idempotency_key for job in jobs} == {"sweep:2027-02-03T00", "sweep:2027-02-03T06"}
