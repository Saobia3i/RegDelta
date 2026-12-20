import { lazy, Suspense } from "react";
import { Banner, Button, Card, EmptyState, PageHeader } from "../components";
import BrandMark from "../components/BrandMark";
import { go, useRoute, type Me } from "../ui";
import Dashboard from "../pages/Dashboard";
import Queue from "../pages/Queue";
import Engagements from "../pages/Engagements";
import EngagementPage from "../pages/Engagement";
import EvidencePage from "../pages/Evidence";
import { SnapshotList, SnapshotNew, SnapshotDetail } from "../pages/Snapshots";
import QuestionnairePage from "../pages/Questionnaire";
import Library from "../pages/Library";
import ExecutiveReport from "../pages/Report";
import RegulatoryChanges from "../pages/RegulatoryChanges";
import { useRegulatoryWorkspace } from "./RegulatoryWorkspaceContext";

const DesignSystemShowcase = import.meta.env.DEV
  ? lazy(() => import("../pages/DesignSystemShowcase"))
  : null;

function PermissionDenied({ missing }: { missing: string }) {
  return (
    <Card>
      <PageHeader
        kicker="Access restricted"
        title="Permission required"
        subtitle={`Your account lacks the required access: ${missing}.`}
        actions={
          <Button variant="primary" onClick={() => go("/")}>
            Return to Overview
          </Button>
        }
      />
      <Banner tone="warning" title="Missing permission">
        Required: <code className="mono">{missing}</code>. Contact a workspace administrator if you need access.
      </Banner>
    </Card>
  );
}

function NotFound() {
  return (
    <Card>
      <BrandMark size="md" className="rd-notfound-brand" />
      <PageHeader kicker="404" title="Page not found" subtitle="The requested route does not exist in RegDelta." />
      <EmptyState
        message="Check the address or return to the Regulatory Overview."
        actionLabel="Go to Overview"
        onAction={() => go("/")}
      />
    </Card>
  );
}

function OverviewPlaceholder({ me }: { me: Me }) {
  const { activeWorkspace } = useRegulatoryWorkspace();
  return (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <PageHeader
        kicker="RegDelta · Detect · Verify · Comply"
        title="Regulatory Overview"
        subtitle={
          activeWorkspace
            ? `Active workspace: ${activeWorkspace.tenant_name}`
            : "Select or sign in to a workspace to run regulatory analysis."
        }
        actions={
          me.is_staff ? (
            <Button variant="primary" onClick={() => go("/regulatory")}>
              Open Regulatory changes
            </Button>
          ) : undefined
        }
      />
      <Banner tone="info" title="Workspace ready">
        Use the sidebar to navigate to Regulatory changes, Review, Action plan, Evaluation, or Settings and members.
      </Banner>
    </div>
  );
}

function RoutePlaceholder({
  kicker,
  title,
  subtitle,
  banner,
}: {
  kicker: string;
  title: string;
  subtitle: string;
  banner: string;
}) {
  return (
    <div style={{ display: "grid", gap: "var(--space-6)" }}>
      <PageHeader kicker={kicker} title={title} subtitle={subtitle} />
      <Banner tone="info" title="Module ready for next upgrade">
        {banner}
      </Banner>
    </div>
  );
}

export function Routes({ me }: { me: Me }) {
  const r = useRoute();
  const [a, b, c] = r;
  const { activeWorkspace } = useRegulatoryWorkspace();

  const hasPerm = (perm: string) =>
    me.memberships.length === 0
      ? import.meta.env.DEV
      : activeWorkspace
        ? activeWorkspace.permissions.includes(perm)
        : me.memberships.some((m) => m.permissions.includes(perm));

  switch (a) {
    case undefined:
    case "":
      return <OverviewPlaceholder me={me} />;
    case "regulatory":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      if (!hasPerm("ai.run")) return <PermissionDenied missing="ai.run" />;
      return <RegulatoryChanges />;
    case "review":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      if (!hasPerm("ai.review") && !hasPerm("ai.run")) return <PermissionDenied missing="ai.review" />;
      return (
        <RoutePlaceholder
          kicker="Step 6 · Human review"
          title="Regulatory Findings Review"
          subtitle="Approve, edit, or reject drafted policy amendments and remediation tasks."
          banner="Findings review queue is currently accessible inside Regulatory changes and will be expanded here."
        />
      );
    case "actions":
      return (
        <RoutePlaceholder
          kicker="Step 7 · Action plan"
          title="Approved Action Plan"
          subtitle="Export approved policy updates and technical remediation tasks as Markdown."
          banner="External GitHub issue creation is read-only by design; use Markdown export for approved tasks."
        />
      );
    case "evaluation":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      return (
        <RoutePlaceholder
          kicker="Evaluation"
          title="Crosswalk & Verifier Evaluation"
          subtitle="Measured precision, recall, and quote verification against NIST OLIR."
          banner="Evaluation metrics are computed deterministically during framework comparison."
        />
      );
    case "settings":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      return (
        <RoutePlaceholder
          kicker="Administration"
          title="Settings and Members"
          subtitle="Workspace profile defaults and tenant membership management."
          banner="Workspace profile defaults and member controls will be mounted here."
        />
      );
    case "console":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      return <Dashboard />;
    case "queue":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      return <Queue />;
    case "engagements":
      return b ? <EngagementPage id={b} tab={c} /> : <Engagements />;
    case "evidence":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      return <EvidencePage id={b} />;
    case "snapshots":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      return b === "new" ? <SnapshotNew /> : b ? <SnapshotDetail id={b} /> : <SnapshotList />;
    case "questionnaires":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      return <QuestionnairePage id={b} />;
    case "library":
      if (!me.is_staff) return <PermissionDenied missing="is_staff (delivery staff)" />;
      return <Library />;
    case "report":
      return <ExecutiveReport id={b} />;
    case "design":
      return import.meta.env.DEV && DesignSystemShowcase ? (
        <Suspense fallback={<p className="muted">Loading design showcase…</p>}>
          <DesignSystemShowcase />
        </Suspense>
      ) : (
        <NotFound />
      );
    default:
      return <NotFound />;
  }
}
