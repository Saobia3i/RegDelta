import { lazy, Suspense, useState } from "react";
import { setTheme } from "../api";
import {
  ActorTag,
  Badge,
  Banner,
  Button,
  Card,
  ChangeTypeChip,
  Checkbox,
  ChartCard,
  CodeText,
  DataTable,
  Dialog,
  Drawer,
  EmptyState,
  ErrorState,
  Field,
  FileDrop,
  FilterBar,
  IconButton,
  Input,
  MoonIcon,
  PageHeader,
  Pagination,
  QuoteBlock,
  Select,
  Skeleton,
  StatTile,
  StatusChip,
  SunIcon,
  Switch,
  Tabs,
  Textarea,
  Toast,
  WordDiff,
  type Column,
} from "../components";

interface SampleRow {
  id: string;
  title: string;
  status: "evidence_found" | "evidence_missing" | "conflict" | "needs_human_review";
  score: number;
}

const ROWS: SampleRow[] = [
  { id: "PR.AA-01", title: "Identity & credential lifecycle", status: "evidence_found", score: 0.92 },
  { id: "GV.OC-01", title: "Organizational context & risk", status: "evidence_missing", score: 0.61 },
  { id: "DE.CM-09", title: "Continuous monitoring coverage", status: "conflict", score: 0.84 },
];

const DashboardFixture = import.meta.env.DEV
  ? lazy(() => import("../features/regulatory/components/DashboardFixture"))
  : null;

const COLUMNS: Column<SampleRow>[] = [
  {
    key: "id",
    header: "Section ID",
    sortable: true,
    sortValue: (r) => r.id,
    render: (r) => <CodeText value={r.id} label={`Copy ${r.id}`} />,
  },
  {
    key: "title",
    header: "Requirement",
    sortable: true,
    sortValue: (r) => r.title,
    render: (r) => r.title,
  },
  {
    key: "status",
    header: "Status",
    render: (r) => <StatusChip status={r.status} />,
  },
  {
    key: "score",
    header: "Confidence",
    align: "right",
    sortable: true,
    sortValue: (r) => r.score,
    render: (r) => `${Math.round(r.score * 100)}%`,
  },
];

const STRESS_HASH = "0123456789abcdef".repeat(4);
const STRESS_URL = ("https://example.com/" + "regulatory-source-".repeat(8)).slice(0, 120);
const STRESS_ENGLISH = ("Review the updated policy wording alongside the original source and record the evidence needed for the next decision. ").repeat(4).slice(0, 300);
const STRESS_BANGLA = "নতুন নীতিমালার প্রতিটি পরিবর্তন মূল উৎসের সঙ্গে মিলিয়ে পর্যালোচনা করতে হবে। সংশ্লিষ্ট প্রমাণ, সিদ্ধান্ত এবং পরবর্তী করণীয় স্পষ্টভাবে লিখে রাখুন। ".repeat(4);
const STRESS_CLIENT = "International Client Regulatory Operations and Regional Assurance Services ".repeat(5).trim();

function TextStress() {
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [tab, setTab] = useState("english");
  return (
    <Card title="Text stress">
      <div className="grid g2">
        <Card title={STRESS_CLIENT}>
          <p>{STRESS_ENGLISH}</p>
          <p lang="bn">{STRESS_BANGLA}</p>
          <CodeText value={STRESS_HASH} label="Copy sample hash" />
          <div><CodeText value={STRESS_URL} label="Copy sample URL" /></div>
          <div className="row">
            <Button onClick={() => setDialog(true)}>{STRESS_CLIENT}</Button>
            <ChangeTypeChip type={STRESS_CLIENT} />
          </div>
        </Card>
        <StatTile label={STRESS_CLIENT} value="12345678901234567890" helper={STRESS_ENGLISH} />
        <ChartCard title={STRESS_CLIENT} summary={STRESS_ENGLISH}
          tableHeaders={["Source", "Identifier"]} tableRows={[[STRESS_URL, STRESS_HASH]]}>
          <p lang="bn">{STRESS_BANGLA}</p>
        </ChartCard>
        <DataTable rows={[STRESS_CLIENT]} rowKey={(r) => r} columns={[
          { key: "client", header: "Client", render: (r) => r },
          { key: "url", header: "Source", render: () => <CodeText value={STRESS_URL} /> },
          { key: "hash", header: "Hash", render: () => <CodeText value={STRESS_HASH} /> },
          { key: "text", header: "Notes", render: () => <><p>{STRESS_ENGLISH}</p><p lang="bn">{STRESS_BANGLA}</p></> },
        ]} />
      </div>
      <div style={{ marginTop: "var(--space-4)" }}>
        <Tabs items={[{ id: "english", label: "English" }, { id: "bangla", label: "Bangla" }]} activeId={tab} onChange={setTab} />
        <div role="tabpanel">{tab === "english" ? STRESS_ENGLISH : <p lang="bn">{STRESS_BANGLA}</p>}</div>
      </div>
      <Button onClick={() => setDrawer(true)}>Open stress drawer</Button>
      <Dialog open={dialog} title={STRESS_CLIENT} onClose={() => setDialog(false)}>
        <p>{STRESS_ENGLISH}</p><p lang="bn">{STRESS_BANGLA}</p><CodeText value={STRESS_HASH} />
      </Dialog>
      <Drawer open={drawer} title={STRESS_CLIENT} onClose={() => setDrawer(false)}>
        <p>{STRESS_ENGLISH}</p><p lang="bn">{STRESS_BANGLA}</p><CodeText value={STRESS_URL} />
      </Drawer>
    </Card>
  );
}

export default function DesignSystemShowcase() {
  const [checked, setChecked] = useState(true);
  const [switched, setSwitched] = useState(false);
  const [tab, setTab] = useState("all");
  const [selectedRow, setSelectedRow] = useState<string | null>("PR.AA-01");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [inputVal, setInputVal] = useState("NIST CSF 2.0");
  const [selectVal, setSelectVal] = useState("formal");
  const [textVal, setTextVal] = useState("Draft policy clause for review.");
  const [query, setQuery] = useState("");

  return (
    <div style={{ display: "grid", gap: "var(--space-8)" }}>
      <PageHeader
        kicker="Development only · #/design"
        title="RegDelta Design System"
        subtitle="Every component rendered across states using design.md tokens."
        actions={
          <div className="row">
            <Button size="sm" icon={<MoonIcon size={16} />} onClick={() => setTheme("dark")}>
              Dark
            </Button>
            <Button size="sm" icon={<SunIcon size={16} />} onClick={() => setTheme("light")}>
              Light
            </Button>
          </div>
        }
      />

      <TextStress />

      <Card title="Bangla Typography (Noto Sans Bengali · 1.75×)">
        <p lang="bn" style={{ margin: 0, fontSize: 16 }}>
          শনাক্ত করুন · যাচাই করুন · মেনে চলুন — প্রতিটি উদ্ধৃতি মূল ভাষায় এবং উৎস পৃষ্ঠা নম্বরসহ যাচাই করা হয়।
        </p>
      </Card>

      <Card title="Buttons & IconButtons">
        <div className="row">
          <Button variant="primary" size="sm">Primary SM</Button>
          <Button variant="primary" size="md">Primary MD</Button>
          <Button variant="primary" size="lg">Primary LG</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" loading>Loading</Button>
          <Button variant="secondary" disabled>Disabled</Button>
          <IconButton aria-label="Toggle dark mode" icon={<MoonIcon size={16} />} onClick={() => setTheme("dark")} />
        </div>
      </Card>

      <Card title="StatusChips, ChangeTypeChips, ActorTags & Badges">
        <div className="row" style={{ marginBottom: "var(--space-4)" }}>
          <StatusChip status="evidence_found" />
          <StatusChip status="evidence_missing" />
          <StatusChip status="conflict" />
          <StatusChip status="needs_human_review" />
        </div>
        <div className="row" style={{ marginBottom: "var(--space-4)" }}>
          <ChangeTypeChip type="Added" />
          <ChangeTypeChip type="Removed" />
          <ChangeTypeChip type="Changed" />
          <ChangeTypeChip type="Reworded" />
          <ChangeTypeChip type="Renumbered" />
          <ChangeTypeChip type="Split" />
          <ChangeTypeChip type="Merged" />
        </div>
        <div className="row" style={{ marginBottom: "var(--space-4)" }}>
          <ActorTag actor="ai" />
          <ActorTag actor="code" />
          <ActorTag actor="verifier" />
          <ActorTag actor="human" />
        </div>
        <div className="row">
          <Badge kind="DRAFT" />
          <Badge kind="SAMPLE" />
          <Badge kind="MOCK" />
        </div>
      </Card>

      <div className="grid g4">
        <StatTile label="Sections parsed" value={106} helper="NIST CSF 2.0" />
        <StatTile label="Verified quotes" value="100%" helper="Code-only check" />
        <StatTile label="Unclear matches" value={14} helper="Borderline band" />
        <StatTile label="Approved items" value={0} helper="Human gate" />
      </div>

      <Card title="Form Controls & FileDrop">
        <div className="grid g3">
          <Field label="Framework name" htmlFor="ds-input" help="Official source label">
            <Input id="ds-input" value={inputVal} onChange={(e) => setInputVal(e.target.value)} />
          </Field>
          <Field label="Policy tone" htmlFor="ds-select" error="Example validation error">
            <Select id="ds-select" invalid value={selectVal} onChange={(e) => setSelectVal(e.target.value)}>
              <option value="formal">Formal regulatory</option>
              <option value="concise">Concise operational</option>
            </Select>
          </Field>
          <Field label="Draft excerpt" htmlFor="ds-textarea">
            <Textarea id="ds-textarea" value={textVal} onChange={(e) => setTextVal(e.target.value)} />
          </Field>
        </div>
        <div className="row" style={{ marginTop: "var(--space-4)" }}>
          <Checkbox label="Resolve borderline unclear pairs" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          <Switch label="Include SAMPLE policies" checked={switched} onChange={setSwitched} />
        </div>
        <div style={{ marginTop: "var(--space-4)" }}>
          <FileDrop label="Upload regulatory PDF" file={file} progress={file ? 100 : null} onFile={setFile} />
        </div>
      </Card>

      <Card title="QuoteBlock, WordDiff & CodeText">
        <div style={{ display: "grid", gap: "var(--space-4)" }}>
          <QuoteBlock
            quote="Identities and credentials for authorized users, services, and hardware are managed by the organization."
            documentName="NIST CSF 2.0"
            version="2024"
            sectionId="PR.AA-01"
            page={20}
            verified={true}
          />
          <QuoteBlock
            quote={null}
            documentName="Client Access Policy"
            version="SAMPLE"
            sectionId="AC-02"
            page={3}
            verified={false}
          />
          <div>
            <WordDiff
              items={[
                { op: "equal", old_text: "Identities and credentials for", new_text: "Identities and credentials for" },
                { op: "delete", old_text: "devices, users and processes" },
                { op: "insert", new_text: "users, services, and hardware" },
              ]}
            />
          </div>
          <div>
            <CodeText value="9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08" truncate={24} label="Copy SHA-256 hash" />
          </div>
        </div>
      </Card>

      <Card title="Tabs, FilterBar, DataTable & Pagination">
        <div style={{ display: "grid", gap: "var(--space-4)" }}>
          <Tabs
            items={[
              { id: "all", label: "All findings" },
              { id: "draft", label: "Draft" },
              { id: "approved", label: "Approved" },
            ]}
            activeId={tab}
            onChange={setTab}
          />
          <FilterBar summary={`Showing ${ROWS.length} items`}>
            <Input
              aria-label="Filter showcase rows"
              placeholder="Search section ID…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ maxWidth: 240 }}
            />
          </FilterBar>
          <DataTable
            rows={ROWS.filter((r) => !query || r.id.toLowerCase().includes(query.toLowerCase()))}
            columns={COLUMNS}
            rowKey={(r) => r.id}
            selectedKey={selectedRow}
            onRowClick={(r) => setSelectedRow(r.id)}
            caption="Sample findings table"
          />
          <Pagination page={page} pageSize={10} total={28} onPageChange={setPage} />
        </div>
      </Card>

      <Card title="ChartCard">
        <ChartCard
          title="Impact status breakdown"
          summary="Distribution across the four safe evidence statuses"
          sampleNote="Sample size: n = 3 illustrative rows"
          tableHeaders={["Status", "Count"]}
          tableRows={[
            ["Evidence found", 1],
            ["Evidence missing", 1],
            ["Conflict", 1],
          ]}
        >
          <div style={{ padding: "var(--space-4)", background: "var(--surface-2)", borderRadius: "var(--radius-md)" }}>
            Chart canvas placeholder — click “View as table” to inspect accessible tabular data.
          </div>
        </ChartCard>
      </Card>

      {DashboardFixture ? (
        <Suspense fallback={<Skeleton lines={4} />}>
          <DashboardFixture />
        </Suspense>
      ) : null}

      <Card title="States, Banners, Dialog, Drawer & Toast">
        <div style={{ display: "grid", gap: "var(--space-4)" }}>
          <Banner tone="info" title="Info banner">
            Source hashes are computed in-memory with SHA-256.
          </Banner>
          <Banner tone="warning" title="Mock provider active">
            Current output uses the offline mock provider. Do not present as a real AI run.
          </Banner>
          <Banner tone="unsupported" title="Not connected yet">
            External GitHub issue creation is not connected; export approved actions as Markdown.
          </Banner>
          <Skeleton lines={2} />
          <EmptyState message="No regulatory runs recorded yet." actionLabel="Upload PDF" onAction={() => {}} />
          <ErrorState message="Provider request timed out." onRetry={() => {}} />
          <div className="row">
            <Button variant="primary" onClick={() => setDialogOpen(true)}>Open Dialog</Button>
            <Button variant="secondary" onClick={() => setDrawerOpen(true)}>Open Drawer</Button>
            <Button variant="ghost" onClick={() => setToastOpen((v) => !v)}>Toggle Toast</Button>
          </div>
          {toastOpen && <Toast message="Review decision saved." tone="success" onDismiss={() => setToastOpen(false)} />}
        </div>
      </Card>

      <Dialog
        open={dialogOpen}
        title="Confirm rejection"
        onClose={() => setDialogOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => setDialogOpen(false)}>Reject &amp; Re-draft</Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>Focus is trapped inside this dialog, Esc closes it, and focus returns to the trigger button.</p>
      </Dialog>

      <Drawer open={drawerOpen} title="Revision history" onClose={() => setDrawerOpen(false)}>
        <p style={{ margin: 0 }}>Drawer panel with focus trap and Escape key support.</p>
      </Drawer>
    </div>
  );
}
