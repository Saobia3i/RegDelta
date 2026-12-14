import { Button, Dialog } from "../../../components";

interface ReviewHelpDialogProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: [string, string][] = [
  ["J", "Select the next finding in the queue"],
  ["K", "Select the previous finding in the queue"],
  ["A", "Open Approve for the selected finding"],
  ["E", "Open Edit for the selected finding"],
  ["R", "Open Reject for the selected finding"],
  ["?", "Open or close this help dialog"],
];

export function ReviewHelpDialog({ open, onClose }: ReviewHelpDialogProps) {
  return (
    <Dialog
      open={open}
      title="Review keyboard shortcuts"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="rd-review-dialog">
        <dl className="rd-shortcut-list">
          {SHORTCUTS.map(([key, description]) => (
            <div key={key}>
              <dt>
                <kbd>{key}</kbd>
              </dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
        <p className="muted">
          Shortcuts are ignored while you type in a comment, text field, or select. They are also
          disabled while a dialog is open.
        </p>
      </div>
    </Dialog>
  );
}
