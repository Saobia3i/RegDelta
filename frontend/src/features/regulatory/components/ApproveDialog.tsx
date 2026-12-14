import { useEffect, useState } from "react";
import { Button, Dialog, Textarea } from "../../../components";
import type { FindingRecord } from "../types";

interface ApproveDialogProps {
  open: boolean;
  finding: FindingRecord;
  reviewerName: string;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (comment: string) => Promise<boolean>;
}

export function ApproveDialog({
  open,
  finding,
  reviewerName,
  busy,
  error,
  onClose,
  onConfirm,
}: ApproveDialogProps) {
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (open) setComment("");
  }, [open]);

  async function submit() {
    const saved = await onConfirm(comment);
    if (saved) onClose();
  }

  return (
    <Dialog
      open={open}
      title={`Approve ${finding.new_id || finding.row_id}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" loading={busy} disabled={busy} onClick={() => void submit()}>
            Approve DRAFT
          </Button>
        </>
      }
    >
      <div className="rd-review-dialog">
        <p>
          Approving records <b>{reviewerName || "your account"}</b> and the time you confirm in the
          append-only audit log. The finding becomes <b>Approved</b>.
        </p>
        <p className="muted">
          Approval records a human review decision. It does not certify legal compliance or
          certification.
        </p>
        <label className="rd-review-dialog__label">
          Reviewer comment (optional)
          <Textarea
            rows={3}
            value={comment}
            maxLength={4000}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Context for the audit trail…"
          />
        </label>
        {error && (
          <p className="rd-review-dialog__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
