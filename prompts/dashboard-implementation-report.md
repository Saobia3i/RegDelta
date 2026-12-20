## 1) Per-stage status

### Stage (a) — `dashboardHelpers.ts` + tests, `charts.tsx` extensions, token aliases
**Done**
- Added pure helpers in `frontend/src/features/regulatory/dashboardHelpers.ts`: 0.1 similarity binning (`binSimilarities`), gold-set outcome segments (`outcomeSegments`), plain sentence generator (`comparisonOutcomeSentence`), change-type counts (`changeTypeCounts`), Code/AI classification counts (`classificationCounts`), unclear detection/range helpers (`isUnclearChange`, `hasUnclearItems`, `unclearBinRange`), `ratioPercent`.
- Added unit tests in `frontend/src/features/regulatory/dashboardHelpers.test.ts` for histogram binning (incl. empty/boundaries/clamp), outcome segments, sentence generation (incl. 0-gold/singular), change-type counts (reworded tracked separately), classification counts, unclear range.
- Extended `frontend/src/charts.tsx` with backward-compatible optional props: `Gauge` gained `max`, `valueLabel`, `ariaLabel`, `note`, `color` (defaults preserve prior behavior). Added keyboard focus/blur tooltip handling on `Donut` segments and `StackedBars` segments (mouse behavior retained).
- Added legacy chart/status aliases in `frontend/src/styles.css` pointing to `design.md` tokens only (no new hex): `--soft`, `--ink`, `--muted`, `--surface-solid`, `--st-good/warning/critical/serious/neutral/na`, `--series-1..4`.

**Not done / caveat**
- No `tokens.css` / `design.md` section-9 changes (not needed; aliases placed in `styles.css` as requested).
- I did not run a separate visual confirmation of existing chart importers after the `charts.tsx` extension (build/type/tests passed; see “Not verified”).

### Stage (b) — Overview tab
**Done (code implemented)**
- Reworked `frontend/src/features/regulatory/components/OverviewTab.tsx` to dashboard layout: Row 1 KPI tiles (Changes found, Unclear, Awaiting review, Approved or edited, Citation verify rate) with source/hint labels; “Changes found” shows total and states it includes reworded, with reworded counted separately as “No action”. “Showing the first 100 findings.” note shown when findings length is 100.
- Replaced `frontend/src/features/regulatory/components/OverviewCharts.tsx` (was ECharts bar charts) with dependency-free SVG/token charts/components (no ECharts import) wrapped in existing `ChartCard` (title, one-sentence takeaway, view-as-table toggle, tooltip, sample-size note).
- Row 2 (only when comparison exists; else EmptyState with next action): precision/recall gauges scored against `N` NIST OLIR relationships (`gold_relationships`), outcome bar over gold set (Matched TP / Missed FN) + plain sentence, separate FP marker “Reported but not in NIST's list” (not merged into gold-set bar), low-recall warning in warning tone with icon+text when `recall < 0.5`. Separate “Reference baseline (lexical)” card uses only static `frontend/src/data/nistRegulatoryData.json` metrics (label/method/sample size 11,448 pairs/gold 155 shown) and states it is not merged with uploaded-run metrics.
- Row 3: change types sorted horizontal bars (not pie), similarity histogram (0.1 bins) with unclear items shaded/labeled by per-item flag and threshold labeled “flagged unclear by the comparison” (no numeric threshold shown; response has no threshold), Code vs AI model stacked bar.
- Row 4: impact-status-by-change-type matrix (real findings), review funnel (awaiting/approved/edited/rejected), citation verification gauge (real analysis quality checks verified/total; source labeled).
- Row 5: “This session” compact table (time, task, provider, model, tokens in/out, cost, latency, request ID). Metadata only.
- State/run handling: `types.ts` extended with optional `requestId`/`mock` on `LastRun`; `RegulatoryProvider.tsx` stores in-memory `runs[]` (newest 20), clears on workspace/tenant change and clears on sign-out/token-absent effect; `useRegulatoryActions.ts` appends real run metadata on analysis/impact completion and tags mock (`provider === "mock"`). Mock runs are tagged `MOCK` in table; headline KPI tiles do not use run rows.
- `Workbench.tsx` wired to pass `runs` and `analysisQuality`.
- Responsive/overflow CSS added in `frontend/src/pages/regulatory-changes.css` (4/2/1 grid, min-width:0, wrapped table container, break-word/anywhere, focus-visible ring for interactive chart elements).
- Dev-only `#/design` fixture added: `frontend/src/features/regulatory/components/DashboardFixture.tsx` (labeled “Sample fixture, not real data”; realistic sample comparison 106-section shape / long IDs / 19 unclear / precision+recall below 0.5 and 20 findings across all review states) lazily mounted in `DesignSystemShowcase.tsx` only when `import.meta.env.DEV`.

**Not done / caveat**
- I did **not** run `npm run build` + `npm test` as a separate gate immediately after stage (b) before starting stage (c) (process miss; see below).
- Visual confirmation in browser at 1440/1024/640/390 px in both themes was not performed (no browser/UI runtime check in this session).
- I did not confirm Dashboard/Assurance/Analytics rendered visually unchanged after shared `charts.tsx` changes.

### Stage (c) — Compare tab
**Done (code implemented)**
- Replaced the 7 text tiles in `frontend/src/features/regulatory/components/ComparisonMetrics.tsx` with the same two gauges + outcome bar (same helper/data model) and kept exact numbers in a table below (precision, recall, TP, FP, FN, predicted relationships, gold N, unclear matches). Low-recall warning retained/shown with icon+text in warning tone (not softened).
- `CompareTab.tsx` still renders `ComparisonMetrics` (no structural break).

**Not done / caveat**
- No separate stage-(c)-only build/test gate was run; instead build+test were run after the combined (b)+(c) changes passed.

## 2) Exact result of the last `npm run build` and `npm test` (with test count)

**Last `npm run build` (frontend, exit code 0):**
```text
    "rowId": "nist-transition-102",
    "oldId": "PR.AC-1",
    "oldText": "Identities and credentials are issued, managed, verified, revoked, and audited for authorized devices, users and processes",
    "newId": "PR.AA-01",
    "newText": "Identities and credentials for authorized users, services, and hardware are managed by the organization",
    "relocation": "Y (moved to)",
    "modifications": "Changed \"issued, managed, verified, revoked, and audited\" to \"managed\" (managed includes the others) Changed \"devices, users and processes\" to \"users, services, and hardware\"",
    "newInCsf20": false,
    "type": "Changed / relocated",
    "goldPositive": true,
    "predictedPositive": true
  }
}
vite v6.4.5 building for production...
transforming...
✓ 706 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                                    0.60 kB │ gzip:   0.37 kB
dist/assets/index-BFIUXtJq.css                    83.33 kB │ gzip:  12.75 kB
dist/assets/RegulatoryAnalyticsCharts-CCjoLH0A.js  3.98 kB │ gzip:   1.57 kB
dist/assets/OverviewCharts-Ct_U-T8e.js            20.77 kB │ gzip:   5.43 kB
dist/assets/ImpactCharts-Bcxl3EUu.js              21.34 kB │ gzip:   7.76 kB
dist/assets/index-Mb7FrUR0.js                    397.71 kB │ gzip: 113.90 kB
dist/assets/chartTokens-KLg8aDyD.js              492.61 kB │ gzip: 168.34 kB
✓ built in 13.49s
```

**Last `npm test` (frontend, exit code 0):**
```text
 RUN  v5.1.2 C:/Users/HP/Documents/RegDelta/RegDelta/frontend


 Test Files  5 passed (5)
      Tests  46 passed (46)
   Start at  13:06:36
   Duration  1.06s (import 37%, tests 32%, worker 17%, transform 14%, environment 1%)

    Isolate  5 workers spawned · ~421ms startup each (spawn + environment, per file)
             at least ~281ms faster with isolate: false — reuses workers across files instead of one per file
```

**Test count:** 46 passed (5 test files).

## 3) Changed/new files (this session), with line counts

**New files**
- `148` lines — `frontend/src/features/regulatory/dashboardHelpers.ts`
- `121` lines — `frontend/src/features/regulatory/dashboardHelpers.test.ts`
- `97` lines — `frontend/src/features/regulatory/components/DashboardFixture.tsx` (dev-only fixture component)
- `112` lines — `prompts/dashboard-plan.md`

**Changed files**
- `277` lines — `frontend/src/charts.tsx`
- `797` lines — `frontend/src/styles.css`
- `234` lines — `frontend/src/features/regulatory/types.ts`
- `208` lines — `frontend/src/features/regulatory/state/RegulatoryProvider.tsx`
- `125` lines — `frontend/src/features/regulatory/hooks/useRegulatoryActions.ts`
- `177` lines — `frontend/src/features/regulatory/components/OverviewTab.tsx`
- `556` lines — `frontend/src/features/regulatory/components/OverviewCharts.tsx`
- `153` lines — `frontend/src/features/regulatory/components/ComparisonMetrics.tsx`
- `263` lines — `frontend/src/features/regulatory/components/Workbench.tsx`
- `2413` lines — `frontend/src/pages/regulatory-changes.css`
- `362` lines — `frontend/src/pages/DesignSystemShowcase.tsx`

**Not changed (intentional):** `product_update.md`, `design.md`/`tokens.css` (no real new token needed), backend files.

## 4) Every importer of `charts.tsx`, and whether any existing export changed behaviour

**Importers found (source search):**
- `frontend/src/pages/Report.tsx:1` — `import { Components, Donut, Gauge, Radar } from "../charts";`
- `frontend/src/pages/Dashboard.tsx:1` — `import { RATING_COLOR, Spark } from "../charts";`
- `frontend/src/pages/Assurance.tsx:3` — `import { STATUS_META } from "../charts";`
- `frontend/src/pages/Analytics.tsx:1` — `import { BarList, Columns, Components, Donut, Gauge, Matrix, Radar, StackedBars, TrendLine } from "../charts";`

(No other source importers of `../charts` / `charts.tsx` found.)

**Existing export behaviour changes**
- **No breaking signature changes** (no exports removed/renamed; no required props added).
- `Gauge`: existing callers pass `score`/`rating`/optional `size` as before; defaults keep prior behavior (`max=100`, value label = rounded score, aria label falls back to old-style score text, color falls back to `RATING_COLOR[rating] || var(--series-1)`). Runtime output for existing callers should be equivalent.
- `Donut`: added `tabIndex={0}` and `onFocus`/`onBlur` tooltip handlers to segments. Mouse behavior unchanged; keyboard focus now also shows tooltip (accessibility addition, minor behavior addition).
- `StackedBars`: added `role="img"`, `tabIndex={0}`, `aria-label`, and `onFocus`/`onBlur` tooltip handlers to segments. Mouse behavior unchanged; keyboard focus now also shows tooltip (accessibility addition).
- `RATING_COLOR`, `STATUS_META`, `Spark`, `Components`, `Radar`, `BarList`, `Columns`, `Matrix`, `TrendLine`: not modified.

## 5) Where the unclear band and threshold come from in code, and whether any number is hard-coded

**Source of “unclear”**
- Per-item comparison data flag: `change.unclear_for_review` (and also treats `change_type === "unclear"` as unclear) via `isUnclearChange()` in `frontend/src/features/regulatory/dashboardHelpers.ts` (lines ~52-56): `return change.unclear_for_review || change.change_type.toLowerCase() === "unclear";`
- Histogram/summary use this per-item flag (`binSimilarities`, `hasUnclearItems`, `unclearBinRange` all consume `unclear_for_review`/`change_type`; no threshold numeric input).

**Threshold / band labeling**
- `frontend/src/features/regulatory/components/OverviewCharts.tsx` (around the histogram): comment states “No numeric threshold is available in the comparison response; use the per-item unclear flag only.” and sets `const thresholdLabel = "flagged unclear by the comparison";` The UI renders `Threshold: {thresholdLabel}` and labels unclear as “Flagged unclear by the comparison (per-item flag)”. No numeric threshold value is read because the comparison response/type has no threshold field.
- The Compare/Overview accuracy uses `recall < 0.5` for the existing low-recall warning rule (this is the pre-existing rule carried over; it is a UI warning threshold, not an “unclear band” threshold).

**Hard-coded numbers?**
- **No hard-coded 0.3 / no hard-coded unclear-band numeric range.**
- `BIN_SIZE = 0.1` and `BIN_COUNT = 10` are hard-coded in `dashboardHelpers.ts` because the requirement specified “0.1 bins”. Bin edges/labels are derived from that.
- `0.5` is used for the low-recall warning condition (existing rule / requirement context “low recall…”); not an unclear threshold.
- The “unclear band” is not rendered as a numeric range; it is represented by per-item unclear flags and the text label “flagged unclear by the comparison”.

## 6) How session runs are stored (limit, clearing, what fields)

**Storage**
- In-memory React reducer state only (`RegulatoryProvider`), field `runs: LastRun[]` in `frontend/src/features/regulatory/state/RegulatoryProvider.tsx`. Not persisted to localStorage/sessionStorage/backend.

**Limit / ordering**
- On `lastRun` action: `runs: [action.run, ...state.runs].slice(0, 20)` (newest first, capped at 20).

**Clearing**
- Cleared on workspace/tenant change: `case "tenant"` returns state with `runs: []` (and clears comparison/analysis/impact/findings/lastRun/errors).
- Cleared on sign-out (token absent): effect `if (!hasToken() && state.runs.length) { dispatch({ type: "tenant", tenantId: "" }); }` which resets state including `runs`.
- Also cleared when there are no eligible tenants (`tenantId` becomes empty via tenant dispatch path).

**Fields stored (metadata only)**
- `LastRun` (`types.ts`): `kind` (`"analysis" | "impact"`), `provider`, `model`, `inputTokens`, `outputTokens`, `costUsd` (`number | null`), `latencyMs`, `at` (epoch ms), optional `requestId` (`string | null`), optional `mock` (`boolean`).
- Populated in `useRegulatoryActions.ts` from real API run response (`run.provider/model/input_tokens/output_tokens/cost_usd/latency_ms/request_id`) plus `Date.now()` and `mock = provider === "mock"`.
- **Not stored:** file text, file contents, model output, prompts/responses, citations.

## 7) Anything not verified

- **No browser/visual runtime verification**: did not render/check Overview/Compare/#/design fixture in an actual browser at 1440/1024/640/390 px or in both themes.
- **Dashboard/Assurance/Analytics visual regression not confirmed** after `charts.tsx` extension (I only confirmed importers and that build/typecheck/tests pass; no visual render).
- **Keyboard/focus tooltip behavior** added to `Donut`/`StackedBars` not manually interaction-tested in browser (code-level only).
- **Sign-out run-clearing effect** not runtime-tested in a live signed-in/out flow (code-level only; relies on `hasToken()` and state update).
- **Real-data end-to-end** behavior not verified against live backend/API responses (only type/build/unit tests).
- **Stage gate process miss**: stage (b) was not followed by its own build+test before stage (c) edits; build+test were run after stage (a) and after combined (b)+(c) only.
- **`product_update.md` not updated** (no documentation entry added for these changes).
- **No lint command** was run (not requested; `npm test`/`npm run build` were run).
- Did not run any git commands that change anything; did not commit.
