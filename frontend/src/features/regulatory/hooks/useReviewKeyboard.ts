import { useEffect } from "react";
import type { FindingRecord } from "../types";

interface ReviewKeyboardArgs {
  enabled: boolean;
  findings: FindingRecord[];
  activeId: string | null;
  onSelect: (finding: FindingRecord) => void;
  onApprove: () => void;
  onEdit: () => void;
  onReject: () => void;
  onHelp: () => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * J/K move through the review queue; A/E/R open the matching decision dialog.
 * Shortcuts never fire while the user is typing or while a dialog is open.
 */
export function useReviewKeyboard({
  enabled,
  findings,
  activeId,
  onSelect,
  onApprove,
  onEdit,
  onReject,
  onHelp,
}: ReviewKeyboardArgs) {
  useEffect(() => {
    if (!enabled) return;

    function handle(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      const key = event.key.toLowerCase();
      const index = findings.findIndex((finding) => finding.id === activeId);
      const current = index >= 0 ? findings[index] : null;

      if (key === "j" && findings.length) {
        event.preventDefault();
        onSelect(findings[(index + 1) % findings.length]);
        return;
      }
      if (key === "k" && findings.length) {
        event.preventDefault();
        onSelect(findings[(index - 1 + findings.length) % findings.length]);
        return;
      }
      if (!current) return;
      if (key === "a") {
        event.preventDefault();
        onApprove();
      } else if (key === "e") {
        event.preventDefault();
        onEdit();
      } else if (key === "r") {
        event.preventDefault();
        onReject();
      } else if (event.key === "?") {
        event.preventDefault();
        onHelp();
      }
    }

    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [activeId, enabled, findings, onApprove, onEdit, onHelp, onReject, onSelect]);
}
