"""Regulatory watch sources and persistent regulatory findings with tenant RLS.

Revision ID: 0004
Revises: 0003
"""
import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None
NEW = ["tenant_regulatory_profiles", "regulatory_watch_sources", "regulatory_findings"]
SCOPE = "(string_to_array(nullif(current_setting('app.tenant_ids', true), ''), ','))::uuid[]"
U = postgresql.UUID(as_uuid=True)


def _ts():
    return [
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    ]


def upgrade() -> None:
    op.create_table(
        "tenant_regulatory_profiles",
        sa.Column("id", U, primary_key=True),
        sa.Column("tenant_id", U, sa.ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, unique=True, index=True),
        sa.Column("industry", sa.String(80), server_default="Financial Services / Banking", nullable=False),
        sa.Column("policy_tone", sa.String(60), server_default="formal_regulatory", nullable=False),
        sa.Column("jurisdiction", sa.String(120), server_default="NIST CSF 2.0", nullable=False),
        sa.Column("preferred_language", sa.String(40), server_default="bilingual_en_bn", nullable=False),
        *_ts(),
    )
    op.create_table(
        "regulatory_watch_sources",
        sa.Column("id", U, primary_key=True),
        sa.Column("tenant_id", U, sa.ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("framework_code", sa.String(60), server_default="NIST-CSF", nullable=False),
        sa.Column("source_type", sa.String(20), server_default="bundled", nullable=False),
        sa.Column("source_uri", sa.String(500), server_default="", nullable=False),
        sa.Column("last_sha256", sa.String(64)),
        sa.Column("last_version_label", sa.String(120)),
        sa.Column("last_checked_at", sa.DateTime(timezone=True)),
        sa.Column("last_change_detected_at", sa.DateTime(timezone=True)),
        sa.Column("status", sa.String(30), server_default="active", nullable=False),
        sa.Column("last_result", postgresql.JSONB()),
        *_ts(),
    )
    op.create_table(
        "regulatory_findings",
        sa.Column("id", U, primary_key=True),
        sa.Column("tenant_id", U, sa.ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("ai_run_id", U, sa.ForeignKey("ai_runs.id", ondelete="SET NULL"), index=True),
        sa.Column("framework_name", sa.String(200), server_default="NIST Cybersecurity Framework 1.1 → 2.0", nullable=False),
        sa.Column("row_id", sa.String(80), nullable=False, index=True),
        sa.Column("old_id", sa.String(60)),
        sa.Column("new_id", sa.String(60)),
        sa.Column("change_type", sa.String(40), server_default="changed", nullable=False),
        sa.Column("impact_status", sa.String(30), server_default="needs_human_review", nullable=False),
        sa.Column("confidence", sa.Float(), server_default="0", nullable=False),
        sa.Column("rationale", sa.Text(), server_default="", nullable=False),
        sa.Column("regulation_quote", sa.Text(), server_default="", nullable=False),
        sa.Column("policy_quote", sa.Text(), server_default="", nullable=False),
        sa.Column("policy_quote_page", sa.Integer()),
        sa.Column("verification_note", sa.Text(), server_default="", nullable=False),
        sa.Column("draft_policy_update", sa.Text(), server_default="", nullable=False),
        sa.Column("remediation_task", sa.Text(), server_default="", nullable=False),
        sa.Column("bangla_summary", sa.Text(), server_default="", nullable=False),
        sa.Column("client_profile", postgresql.JSONB(), server_default="{}", nullable=False),
        sa.Column("policy_label", sa.String(240), server_default="", nullable=False),
        sa.Column("is_sample", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("review_state", sa.String(20), server_default="draft", nullable=False),
        sa.Column("reviewer_id", U, sa.ForeignKey("users.id")),
        sa.Column("reviewer_comment", sa.Text(), server_default="", nullable=False),
        sa.Column("reviewed_at", sa.DateTime(timezone=True)),
        sa.Column("revision_count", sa.Integer(), server_default="0", nullable=False),
        sa.Column("revision_history", postgresql.JSONB(), server_default="[]", nullable=False),
        sa.Column("version", sa.Integer(), server_default="1", nullable=False),
        *_ts(),
    )
    for t in NEW:
        op.execute(f"GRANT SELECT, INSERT, UPDATE, DELETE ON {t} TO RegDelta_app")
        op.execute(f"ALTER TABLE {t} ENABLE ROW LEVEL SECURITY")
        op.execute(
            f"CREATE POLICY {t}_tenant_isolation ON {t} "
            f"USING (tenant_id = ANY({SCOPE})) WITH CHECK (tenant_id = ANY({SCOPE}))"
        )


def downgrade() -> None:
    for t in reversed(NEW):
        op.drop_table(t)
