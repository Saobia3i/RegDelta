import { useEffect, useState } from "react";
import { Button, Dialog, Switch, Textarea } from "../../../components";
import type { FindingRecord } from "../types";

const MIN_COMMENT = 10;

interface RejectDialogProps {
  open: boolean;
  finding: FindingRecord;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (comment: string, redraft: boolean) => Promise<boolean>;
}

export function RejectDialog({
  open,
  finding,
  busy,
  error,
  onClose,
  onConfirm,
}: RejectDialogProps) {
  const [comment, setComment] = useState("");
  const [redraft, setRedraft] = useState(true);

  useEffect(() => {
    if (!open) return;
    setComment("");
    setRedraft(true);
  }, [open]);

  const remaining = MIN_COMMENT - comment.trim().length;
  const valid = remaining <= 0;

  async function submit() {
    const saved = await onConfirm(comment, redraft);
    if (saved) onClose();
  }

  return (
    <Dialog
      open={open}
      title={`Reject ${finding.new_id || finding.row_id}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={busy}
            disabled={busy || !valid}
            onClick={() => void submit()}
          >
            {redraft ? "Reject and redraft" : "Reject"}
          </Button>
        </>
      }
    >
      <div className="rd-review-dialog">
        <p>
          The finding returns for redrafting when the switch is on. Your comment is required so the
          model knows what to change, and it is kept in the audit trail either way.
        </p>
        <label className="rd-review-dialog__label">
          Rejection comment (at least {MIN_COMMENT} characters)
          <Textarea
            rows={4}
            value={comment}
            maxLength={4000}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Explain what the model must revise…"
          />
        </label>
        <p className={`rd-review-dialog__count ${valid ? "" : "rd-review-dialog__count--short"}`}>
          {valid ? "Comment length is sufficient." : `${remaining} more character(s) required.`}
        </p>

        <div className="rd-review-switch">
          <Switch checked={redraft} onChange={setRedraft} label="Redraft on reject" />
          <small>
            Sends the rejection comment back to the model. If the AI budget is exhausted, the
            rejection is still saved but the re-draft is skipped.
          </small>
        </div>

        {error && (
          <p className="rd-review-dialog__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
