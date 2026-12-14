import { useEffect, useMemo, useState } from "react";
import { Button, Dialog, Textarea } from "../../../components";
import type { FindingRecord, RevisionEntry } from "../types";

interface EditFindingDialogProps {
  open: boolean;
  finding: FindingRecord;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (policyUpdate: string, remediationTask: string) => Promise<boolean>;
}

function previousVersion(finding: FindingRecord): RevisionEntry | null {
  const history = finding.revision_history || [];
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const entry = history[index];
    if (entry.previous_policy_update || entry.previous_remediation_task) return entry;
  }
  return null;
}

export function EditFindingDialog({
  open,
  finding,
  busy,
  error,
  onClose,
  onConfirm,
}: EditFindingDialogProps) {
  const [policyText, setPolicyText] = useState(finding.draft_policy_update);
  const [taskText, setTaskText] = useState(finding.remediation_task);
  const [showPrevious, setShowPrevious] = useState(false);
  const previous = useMemo(() => previousVersion(finding), [finding]);

  useEffect(() => {
    if (!open) return;
    setPolicyText(finding.draft_policy_update);
    setTaskText(finding.remediation_task);
    setShowPrevious(false);
  }, [open, finding.draft_policy_update, finding.remediation_task]);

  async function submit() {
    const saved = await onConfirm(policyText, taskText);
    if (saved) onClose();
  }

  return (
    <Dialog
      open={open}
      title={`Edit ${finding.new_id || finding.row_id}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={busy}
            disabled={busy || !policyText.trim() || !taskText.trim()}
            onClick={() => void submit()}
          >
            Save edited draft
          </Button>
        </>
      }
    >
      <div className="rd-review-dialog">
        <p className="muted">
          Saving records an Edit decision and keeps the previous text in the revision history. The
          server still applies the safe-language filter.
        </p>

        <label className="rd-review-dialog__label">
          Draft policy update
          <Textarea
            rows={5}
            value={policyText}
            maxLength={8000}
            onChange={(event) => setPolicyText(event.target.value)}
          />
        </label>
        <label className="rd-review-dialog__label">
          Technical remediation task
          <Textarea
            rows={4}
            value={taskText}
            maxLength={4000}
            onChange={(event) => setTaskText(event.target.value)}
          />
        </label>

        {previous && (
          <div className="rd-review-previous">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowPrevious((value) => !value)}
            >
              {showPrevious ? "Hide previous version" : "Show previous version"}
            </Button>
            {showPrevious && (
              <div className="rd-review-previous__body">
                <span className="rd-kicker">Previous policy update</span>
                <p dir="auto">{previous.previous_policy_update || "Not recorded"}</p>
                <span className="rd-kicker">Previous remediation task</span>
                <p dir="auto">{previous.previous_remediation_task || "Not recorded"}</p>
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="rd-review-dialog__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
