import { ActorTag, type ActorKind } from "../../../components";
import type { DocumentResult } from "../types";

interface SevenStepTrackerProps {
  comparisonDone: boolean;
  analysis: DocumentResult | null;
  findingsCount: number;
  approvedCount: number;
  hasFile: boolean;
  watchedSha: string | null;
}

interface TrackerStep {
  n: string;
  label: string;
  actor: ActorKind;
  extraActor?: ActorKind;
  detail: string;
  state: "done" | "partial" | "ready" | "gate";
}

export function SevenStepTracker({
  comparisonDone,
  analysis,
  findingsCount,
  approvedCount,
  hasFile,
  watchedSha,
}: SevenStepTrackerProps) {
  const mapped = findingsCount > 0;
  const analysisDone = !!analysis;
  const hasUnverifiedItems =
    !!analysis &&
    (analysis.result.summary_evidence.needs_human_review ||
      analysis.result.key_actions.some((action) => action.needs_human_review));
  const drafted = Boolean(analysisDone || mapped);

  const steps: TrackerStep[] = [
    {
      n: "01",
      label: "Detect & ingest",
      actor: "code",
      detail: watchedSha ? "SHA-256 tracked" : hasFile ? "Document selected" : "Watch or upload",
      state: watchedSha || comparisonDone ? "done" : hasFile ? "partial" : "ready",
    },
    {
      n: "02",
      label: "Compare",
      actor: "code",
      extraActor: "ai",
      detail: "Model only for unclear pairs",
      state: comparisonDone ? "done" : "ready",
    },
    {
      n: "03",
      label: "Map",
      actor: "ai",
      detail: "Four safe impact statuses",
      state: mapped ? "done" : "ready",
    },
    {
      n: "04",
      label: "Draft",
      actor: "ai",
      detail: analysisDone && !analysis.result.summary ? "Summary withheld; evidence unverified" : "Policy text, fix tasks, Bangla",
      state: analysisDone && !analysis.result.summary ? "partial" : drafted ? "done" : "ready",
    },
    {
      n: "05",
      label: "Verify",
      actor: "verifier",
      detail: hasUnverifiedItems ? "Some cited evidence could not be verified" : "Exact-quote check in code",
      state: hasUnverifiedItems ? "partial" : drafted ? "done" : "ready",
    },
    {
      n: "06",
      label: "Approve",
      actor: "human",
      detail: "Approve, edit, or reject",
      state: approvedCount > 0 ? "done" : "gate",
    },
    {
      n: "07",
      label: "Act",
      actor: "code",
      detail: "After approval only",
      state: approvedCount > 0 ? "done" : "gate",
    },
  ];

  return (
    <section className="rd-step-rail" aria-label="Regulatory seven-step workflow and fixed actors">
      <div className="rd-step-rail__head">
        <span className="rd-kicker">Seven-step workflow - fixed actor per step</span>
        <span className="rd-step-rail__note">No external action runs before human approval.</span>
      </div>
      <ol className="rd-step-rail__list">
        {steps.map((step) => (
          <li key={step.n} data-state={step.state} className="rd-step-rail__item">
            <span className="rd-step-rail__number">{step.n}</span>
            <div className="rd-step-rail__body">
              <b>{step.label}</b>
              <small>{step.detail}</small>
              <span className="rd-step-rail__actors">
                <ActorTag actor={step.actor} />
                {step.extraActor && <ActorTag actor={step.extraActor} />}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
