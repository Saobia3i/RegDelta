import type { ReactNode } from "react";
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CodeIcon,
  CpuIcon,
  HelpCircleIcon,
  ShieldCheckIcon,
  UserIcon,
  XCircleIcon,
} from "./icons";

export type EvidenceStatus =
  | "evidence_found"
  | "evidence_missing"
  | "conflict"
  | "needs_human_review";

const STATUS_META: Record<EvidenceStatus, { label: string; tone: string; icon: ReactNode }> = {
  evidence_found: {
    label: "Evidence found",
    tone: "found",
    icon: <CheckCircleIcon size={16} />,
  },
  evidence_missing: {
    label: "Evidence missing",
    tone: "missing",
    icon: <AlertCircleIcon size={16} />,
  },
  conflict: {
    label: "Conflict",
    tone: "conflict",
    icon: <XCircleIcon size={16} />,
  },
  needs_human_review: {
    label: "Needs human review",
    tone: "review",
    icon: <HelpCircleIcon size={16} />,
  },
};

export function StatusChip({ status, suffix }: { status: EvidenceStatus; suffix?: string }) {
  const meta = STATUS_META[status] ?? STATUS_META.needs_human_review;
  return (
    <span className={`rd-status-chip rd-status-chip--${meta.tone}`}>
      {meta.icon}
      <span>
        {meta.label}
        {suffix ? ` ${suffix}` : ""}
      </span>
    </span>
  );
}

export type ChangeType =
  | "Added"
  | "Removed"
  | "Changed"
  | "Reworded"
  | "Renumbered"
  | "Split"
  | "Merged";

export function ChangeTypeChip({ type }: { type: ChangeType | string }) {
  return <span className="rd-change-chip">{type}</span>;
}

export type ActorKind = "ai" | "code" | "verifier" | "human";

const ACTOR_META: Record<ActorKind, { label: string; icon: ReactNode }> = {
  ai: { label: "AI model", icon: <CpuIcon size={16} /> },
  code: { label: "Plain code", icon: <CodeIcon size={16} /> },
  verifier: { label: "Code-only verifier", icon: <ShieldCheckIcon size={16} /> },
  human: { label: "Human decision", icon: <UserIcon size={16} /> },
};

export function ActorTag({ actor }: { actor: ActorKind }) {
  const meta = ACTOR_META[actor];
  return (
    <span className={`rd-actor-tag rd-actor-tag--${actor}`}>
      {meta.icon}
      <span>{meta.label}</span>
    </span>
  );
}

export type BadgeKind = "DRAFT" | "SAMPLE" | "MOCK";

export function Badge({ kind }: { kind: BadgeKind }) {
  if (kind === "MOCK") {
    return (
      <span className="rd-badge rd-badge--mock">
        <AlertTriangleIcon size={16} />
        <span>MOCK</span>
      </span>
    );
  }
  if (kind === "SAMPLE") {
    return <span className="rd-badge rd-badge--sample">SAMPLE</span>;
  }
  return <span className="rd-badge rd-badge--draft">DRAFT</span>;
}
