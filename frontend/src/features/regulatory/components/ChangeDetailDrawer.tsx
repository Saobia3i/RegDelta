import { ActorTag, Button, Drawer, WordDiff } from "../../../components";
import { changeIds, changeKey, changeLabel } from "../compareHelpers";
import type { DetectedChange } from "../types";

interface ChangeDetailDrawerProps {
  change: DetectedChange;
  index: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

function SectionText({ label, sections }: { label: string; sections: DetectedChange["old_sections"] }) {
  return (
    <section className="rd-change-detail__side">
      <span className="rd-kicker">{label}</span>
      {sections.length ? (
        sections.map((section) => (
          <article key={section.id}>
            <b className="mono">{section.id}</b>
            <p dir="auto">{section.text}</p>
          </article>
        ))
      ) : (
        <p className="muted">No section exists on this side.</p>
      )}
    </section>
  );
}

export function ChangeDetailDrawer({
  change,
  index,
  total,
  onPrevious,
  onNext,
  onClose,
}: ChangeDetailDrawerProps) {
  const { oldIds, newIds } = changeIds(change);
  const unclear = change.unclear_for_review || change.change_type.toLowerCase() === "unclear";

  return (
    <Drawer
      key={changeKey(change)}
      open
      title={`Change ${index + 1} of ${total} · ${changeLabel(change.change_type)}`}
      onClose={onClose}
      footer={
        <div className="rd-change-detail__footer">
          <Button
            size="sm"
            variant="secondary"
            disabled={index === 0}
            onClick={onPrevious}
          >
            Previous change
          </Button>
          <Button size="sm" variant="secondary" disabled={index >= total - 1} onClick={onNext}>
            Next change
          </Button>
        </div>
      }
    >
      <div className="rd-change-detail__meta">
        <span>
          Similarity <b>{(change.similarity * 100).toFixed(1)}%</b>
        </span>
        <ActorTag actor={change.classification_source === "model" ? "ai" : "code"} />
        {unclear ? (
          <span className="rd-status-chip rd-status-chip--review">Unclear · needs review</span>
        ) : (
          <span className="muted">Not flagged unclear</span>
        )}
        <span className="muted">
          {oldIds} → {newIds}
        </span>
      </div>

      <div className="rd-change-detail__grid">
        <SectionText label={`Old · ${oldIds}`} sections={change.old_sections} />
        <SectionText label={`New · ${newIds}`} sections={change.new_sections} />
      </div>

      <section className="rd-change-detail__block">
        <span className="rd-kicker">Why this classification</span>
        <p dir="auto">{change.reason}</p>
      </section>

      <section className="rd-change-detail__block">
        <span className="rd-kicker">Word-level diff</span>
        <div dir="auto" className="rd-change-detail__diff">
          <WordDiff items={change.word_diff} />
        </div>
      </section>
    </Drawer>
  );
}
