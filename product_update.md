# RegDelta Product Updates

> Living phase log. Update this file at the end of every phase as required by [`product.md`](product.md). Preserve earlier entries; add new dated entries rather than replacing context.

## Current status

- **Product:** RegDelta â€” regulatory change detection, evidence-backed policy drafting, and human-approved fix tasks.
- **Current phase:** Phase 0 â€” Align scope and establish a trustworthy baseline.
- **Overall delivery status:** Planning and baseline alignment; no phase is recorded as complete yet.
- **Last updated:** 2026-12-14.
- **Source context:** Project plan/team handbook and project report PDFs supplied by the user; see `product.md` Â§12.

## Phase tracker

| Phase | Status | Owner | Completion date | Notes |
|---|---|---|---|---|
| 0 â€” Align scope and baseline | In progress | To assign | â€” | Confirm current repo/application, architecture, owners, schedule, source licensing, and demo boundary. |
| 1 â€” Ingestion and parsing | Not started | To assign | â€” | NIST CSF 1.1 and 2.0 source versions with provenance. |
| 2 â€” Comparison and evaluation | Not started | To assign | â€” | Seven change types; score against NIST crosswalk. |
| 3 â€” Workspace, policies, retrieval | Not started | To assign | â€” | Synthetic client policies and tenant isolation. |
| 4 â€” Mapping and abstention | Not started | To assign | â€” | Four impact statuses; schema and model logs. |
| 5 â€” Drafting and Bangla summary | Not started | To assign | â€” | DRAFT policy updates, fix tasks, reviewed Bangla summary. |
| 6 â€” Quote verifier and safeguards | Not started | To assign | â€” | Code-only exact quote check and safe failure behavior. |
| 7 â€” Human review and audit | Not started | To assign | â€” | Approve/edit/reject with re-validation and history. |
| 8 â€” Approved actions | Not started | To assign | â€” | GitHub issues only after approval; safe fallback. |
| 9 â€” UI and integrated demo | Not started | To assign | â€” | Traceable end-to-end consultant workflow. |
| 10 â€” Evaluation and handoff | Not started | To assign | â€” | Reproducible measured results, demo, and documentation. |

## Starting context and baseline findings

- The product report defines a seven-step pipeline: Detect, Compare, Map, Draft, Verify, Approve, Act.
- Initial measured framework pair: NIST CSF 1.1 (2018) to CSF 2.0 (2024), scored against the official crosswalk.
- Bangladesh Bank is conditional on legal usability and successful parsing. ISO 27001, ISO 42001, and SOC 2 are roadmap items only unless licensed text becomes available.
- The safety boundary is strict: exact source quotes verified by code; abstain when uncertain; drafts stay DRAFT until a human approves; no â€œcompliantâ€ claim; no external action before approval.
- Demo policy data should be synthetic and labelled SAMPLE. The Bangla action-plan summary needs a Bangla-speaking reviewer.
- The repository root README and frontend branding say RegDelta, but the current root source tree (`backend/`, `frontend/`, `docker-compose.yml`) is still structured and described as a RegDelta Operations Console/compliance delivery platform. Its relationship to the regulatory-change product in this plan has not yet been verified. Do not count its features as implementation of the planned regulatory-change workflow until Phase 0 establishes what can be reused, replaced, or isolated.
- Confirm actual runtime, framework, persistence, deployment, model provider, source licences, due dates, team availability, and phase owners during Phase 0. Do not assume the old applicationâ€™s stack is the intended RegDelta architecture.

## Decisions and open items

| Item | State | Owner | Decision / next step |
|---|---|---|---|
| Existing RegDelta Operations Console code | Open | Phase 0 owner | Inventory it and decide reuse/replacement/isolation; document the reason. |
| Target schedule and demo date | Open | Team Lead | Confirm against competition schedule and team availability. |
| Architecture and deployment | Open | Team Lead + backend/full-stack | Agree after repository baseline review. |
| NIST source locations, hashes, and licence notes | Open | Ingestion owner | Record exact source metadata before ingesting. |
| Bangladesh Bank source and licence | Conditional | Team Lead | Include only if legally usable and parse quality is acceptable. |
| Model provider, model, and pricing date | Open | AI/ML owner | Record before any measured run. |

### Phase 0 investigation note â€” 2026-11-18 (partial; phase remains in progress)

- **Observed:** project metadata and visible login/navigation branding use RegDelta, while the README and backend routes describe the older compliance-delivery product. This does not demonstrate that the planned regulation-version comparison workflow is implemented.
- **Environment:** Node 22 is available. Docker and a Python runtime are not available in this environment, so the documented full-stack startup path could not be run.
- **Frontend check:** `npm ci` could not complete because the package registry was unavailable; an offline retry failed because Vite was not in the local npm cache. A build attempt therefore stopped with `tsc` unavailable. The partial `node_modules` created by the attempt was removed.
- **Follow-up check:** with approved registry access, `npm ci --no-audit --no-fund` installed 71 frontend packages and `npm run build` completed successfully (TypeScript check and Vite production build; 42 modules transformed).
- **Result:** frontend production build is verified. Full application runtime and backend startup are **not verified**: Python 3.13, PostgreSQL 16, and Docker are not available here. Repository inspection also found no implementation or data for the requested NIST CSF comparison, NIST crosswalk evaluation, or Bangla summary, so the specified 9-shot demo and its metrics cannot be produced from the current prototype.
- **Model setting:** current backend configuration defaults to the offline `mock` provider (`mock-keyword-v1`). This is not a recorded RegDelta regulatory-change evaluation and must not be presented as a measured NIST result.
- **Next step:** Phase 0 owner should reconcile the actual product scope and source tree, then run the backend and database in a fully provisioned development environment. Phases 1â€“10 must be implemented before the requested regulatory-change demo can be recorded honestly.
| Real consultant baseline hours | Open | Business/presentation owner | Obtain a sourced statement or mark â€œto be validated.â€ |
| Competition role: Business Analyst | Assigned | Saobia Islam | User confirmed they are Saobia Islam. |
| Competition role: Presentation Lead | Assigned | Rafat Abdullah Pantho | User confirmed this assignment. |
| Advisor contribution/date | Open | M Rahman Amit | Report says architecture review only; exact items reviewed/changed and date still needed. |

### Team roster confirmation â€” 2026-11-18

The user confirmed this roster for the project/submission:

- **Team Lead & AI/ML Engineer:** Saobia Islam
- **Backend Developer:** Rafat Abdullah Pantho
- **UI/UX Designer / Frontend Developer:** Farhana Rahman
- **AI Engineer:** Sadman Saqib
- **Full-Stack Developer:** MD Sahariaj Hosen
- **NRB Advisor:** M Rahman Amit (exact contribution and review date still unconfirmed)

For the competition's five declared roles: Leader â€” Saobia Islam; Business Analyst â€” Saobia Islam; UI/UX â€” Farhana Rahman; Backend â€” Rafat Abdullah Pantho; Presentation Lead â€” Rafat Abdullah Pantho. Saobia and Rafat each hold two declared roles. Sadman Saqib and MD Sahariaj Hosen remain additional technical roles. The advisor's exact contribution and review date are still unconfirmed.

## Phase completion log

No phases have been completed yet.

## Urgent demo vertical-slice progress â€” 2026-11-18 (not phase completion)

This work began after the user asked to run the project and demonstrate the video flow. It is a browser-only vertical slice; it does not mean the formal phases below are complete.

- **Sources:** downloaded the public NIST CSF 1.1 Core, NIST CSF 1.1â†’2.0 transition overview, and NIST OLIR relationship workbook into `frontend/public/demo/`. `frontend/scripts/build-demo-data.cjs` hashes the sources and generates `frontend/src/data/nistDemoData.json`. The example `PR.AC-1 â†’ PR.AA-01` is present in the actual NIST transition rows. The historical 2023 draft CSF 2.0 export was excluded after inspection; final-version descriptions come from the NIST transition workbook.
- **Demo UI:** added an unauthenticated local route `#/demo` with nine navigable shots: detect, change list, impact map, DRAFT and quotes, verifier, Bangla summary, local approve/edit/reject, GitHub issue preview/action-list export, and run log. Bangla summary is also pinned in the sidebar and shown on the draft screen.
- **Prototype behavior:** change list uses source workbook rows; sample impact result is deterministic keyword matching; draft is a local template; two exact quote checks are calculated in the browser; decisions and run logs persist in browser localStorage. GitHub panel is preview only; it creates no external issue. Bangla text is a draft and has not been reviewed by a named Bangla-speaking teammate.
- **AI and metrics:** this demo route makes zero AI calls. It must not be presented as an AI-generated result. NIST change-detection precision/recall, abstention rate, model cost, and model runtime are not measured. The separate fixed lexical candidate-relationship baseline has 31 TP, 10 FP, and 124 FN over 11,448 possible CSF subcategory pairs against 155 OLIR reference pairs: precision 75.6%, recall 20.0%. This is not change-detection performance; the NIST-hosted OLIR includes third-party relationships that NIST does not correctness-test.
- **Build:** frontend dependency install succeeded with registry access. `npm run build` passed after adding the demo route and data generator (TypeScript check plus Vite production build; 45 modules transformed).
- **Runtime:** only the Vite frontend demo can run locally in the present environment. The Python backend, PostgreSQL, and Docker runtime remain unavailable here. No screen recording or MP4 has been created.
- **Next step:** use the running browser demo for a transparent prototype walkthrough, then complete backend integration, model-backed mapping/drafting, measured change evaluation, real GitHub integration, and human Bangla review before calling the submission fully submittable.

### OpenRouter provider integration â€” 2026-11-18 (implementation added; live call not verified)

- **Delivered:** added `OpenRouterProvider` to the existing provider-agnostic backend, using OpenRouter's `/chat/completions` API with JSON Schema response format and parameter-capable provider routing. The integration captures provider/model, response ID, token usage, reported cost when supplied by OpenRouter, and latency for existing AI task-run logging.
- **Configuration:** `.env.example` documents `RegDelta_AI_PROVIDER=openrouter`, `RegDelta_OPENROUTER_API_KEY`, and the required `RegDelta_AI_MODEL` model ID. The key is read server-side and is never part of frontend configuration. Optional attribution headers and a configurable API base URL are supported.
- **Safety/validation:** requests require schema-capable routing; returned content is parsed as JSON, and timeout, refusal, truncation, HTTP, and malformed-response cases produce provider errors without printing credentials or response bodies. Existing task validation remains responsible for checking task-specific output. If OpenRouter omits reported cost, existing configured per-token prices are used as an estimate and should be updated for the selected model.
- **Verification:** not run against OpenRouter. This environment has no Python runtime and no OpenRouter API key; the backend cannot be live-tested here. The provider remains `mock` by default until the local environment is configured.
- **Demo status:** the browser-only `#/demo` NIST walkthrough still makes no model calls. This provider adds AI for the backend's existing evidence-review/questionnaire tasks; connecting it to regulatory-change impact and drafting is a separate implementation step.

### Existing RegDelta app integration â€” 2026-11-18 (partial; no phase completion)

- **Correction:** the earlier NIST walkthrough was mounted as a separate `/demo` route. That was not the requested product integration. It has now been moved into the existing authenticated React application as the staff-only **Regulatory changes** workspace at `#/regulatory`; the separate `/demo` route and login shortcut are removed.
- **Existing app retained:** this change uses the existing React shell, staff authorization context, navigation, API client conventions, build pipeline, backend, and database architecture. It does not replace the RegDelta application with a new app.
- **Branding:** copied the user-provided RegDelta shielded-delta logo to `frontend/public/regdelta-logo.png`, applied it to the shared signed-in shell and login, and updated the document title.
- **Source organization:** renamed the NIST data generator and generated data for regulatory-source usage; public reference workbooks now live in `frontend/public/regulatory-sources/`.
- **Current functional boundary:** the regulatory workspace is still an in-browser preview built from bundled NIST reference data. Run records and approve/edit/reject state are browser-local; impact mapping is a keyword illustration; draft text is static; quote checks only verify exact substrings in bundled text; the GitHub panel does not create issues. No server-side regulation, change, policy, draft, approval, or run records have been added yet. The page explicitly says the initial source-list action does not execute change detection.
- **Verification:** frontend production build passed after mounting the workspace into the existing shell and reorganizing the source data. Full app login/runtime remains unverified because this environment does not have the Python/PostgreSQL backend runtime available.
- **Next engineering step:** implement durable source/version/change/run records and workspace-scoped APIs using the existing SQLAlchemy/FastAPI patterns, then replace browser-only preview behavior one product phase at a time. Do not mark Phase 1 or the product demonstration complete based on this shell integration.

### One live AI hero flow â€” 2026-11-18 (local development slice; production API/persistence pending)

- **Product flow:** replaced the static nine-screen walkthrough with one working hero flow in the existing RegDelta staff shell: select an official NIST CSF 1.1â†’2.0 transition row (default `PR.AC-1 â†’ PR.AA-01`) and clearly labelled synthetic policy text; call OpenRouter; render an AI impact review, proposed policy draft, remediation task, Bangla summary, and exact source quotes.
- **Provider/model:** OpenRouter using `google/gemini-3-flash-preview`. The local development endpoint accepts the server-side `TENSOR_OPENROUTER_API` setting; the key is never included in frontend code or responses. The OpenRouter Gemini listing reports JSON Schema output support; the endpoint sends `require_parameters: true` and independently validates output. It rejects citations unless the exact quote occurs in the supplied NIST source or synthetic policy. [OpenRouter model listing](https://openrouter.ai/google/gemini-3-flash-preview)
- **Development access:** local Vite dev mode provides a local reviewer shell for `#/regulatory` when API/database login is unavailable. This bypass exists only when `import.meta.env.DEV` is true. `/api/regulatory/analyze` is Vite dev middleware, not a production FastAPI route. Do not expose the dev server beyond localhost.
- **Real-call verification:** two live OpenRouter requests returned successfully and passed both exact-quote checks. One captured run: `needs_human_review`; 2 citations verified (NIST `PR.AA-01` and `SAMPLE-POLICY-1`); 719 input tokens; 349 output tokens; reported cost `$0.0014065`; latency 2,711 ms; draft and Bangla summary present. This is one smoke example, not an evaluation result.
- **Credential incident/containment:** the user-provided OpenRouter key was accidentally emitted while inspecting `.env`. Its local `.env` value was cleared and Vite servers stopped. Revoke/rotate the key in OpenRouter and place the replacement in the ignored project `.env` before restarting. No credential value is stored in this update or source files.
- **Known gaps:** no persistent backend run record; no evaluation of change-detection precision/recall; no final Bangla human review; no approval persistence; no GitHub issue creation. The UI labels generated content DRAFT and warns against real client data.
- **Verification:** frontend TypeScript/Vite production build passed. Live endpoint smoke requests passed before credential containment. The app is currently stopped; restart after rotating the key.

### Original-file upload hero flow â€” 2026-11-18 (public-source walkthrough verified; user-original upload ready)

- **User direction:** submission only needs one real end-to-end flow; avoid prewritten/hardcoded output and use the team's original file with AI summary, Bangla summary, and citations.
- **Implemented in existing app:** replaced the earlier selected-NIST-row/synthetic-policy screen with a real-file upload page at `#/regulatory`. It accepts text-based PDF, TXT, and Markdown (12 MB maximum). PDF text is extracted with PDF.js while retaining page numbers; PDF byte SHA-256 is calculated; the file is held in memory and is not stored by the local endpoint.
- **Live processing:** local Vite server middleware receives the uploaded file, extracts text, sends only that text and source metadata to OpenRouter Gemini (`google/gemini-3-flash-preview`), and returns English summary, Bangla summary, action items, request usage/cost/latency, and page-level quotations. No prefilled result exists.
- **Citation control:** response is schema-constrained and the local API independently requires every citation quote to be an exact substring of text extracted from the claimed page. A mismatch or malformed response returns an error and no summary.
- **Runtime config:** checked `.env` variable names without printing values; the active `RegDelta_AI_PROVIDER`, Gemini model, and OpenRouter key are loaded. A no-file request returned the expected `400 Choose a file` without making a model call. Frontend root returned HTTP 200. PDF.js Node import resolved. Full TypeScript/Vite build passed.
- **Recording input provided:** added the official NIST CSF 2.0 public PDF at `frontend/public/recording-input/NIST-CSF-2.0.pdf` (1,518,858 bytes; [official NIST publication page](https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20)). The file picker can load it directly from `E:\vs code projects\RegDelta\RegDelta\frontend\public\recording-input\NIST-CSF-2.0.pdf`, or from the running site at `/recording-input/NIST-CSF-2.0.pdf`. Label it **Sample Public Data**.
- **Live end-to-end run on the actual PDF:** uploaded `NIST-CSF-2.0.pdf` to the local API, extracted 32/32 pages and 68,280 characters, sent the extracted document to OpenRouter Gemini, and received an English summary, Bangla summary, four draft actions, and four citations. Model: `google/gemini-3-flash-preview`; 13,703 input tokens; 777 output tokens; reported cost `$0.0091825`; latency 8,126 ms; request ID `gen-1795014641-e7oINasdFaHH9V0k9McY`. The model response marked `needs_human_review=false`; UI still labels generated material as DRAFT / human review. This is one smoke run, not an accuracy evaluation.
- **Citation verification:** API exact-page quote validation passed; an independent second extraction using PDF.js confirmed all four output quotations occur on the claimed PDF pages: 8, 11, 12, and 22. This verifies quote presence and page provenance, not that the model's interpretation/action suggestions are substantively correct.
- **Runtime now:** local Vite page is HTTP 200 at `http://127.0.0.1:5173/#/regulatory`; the PDF is served at HTTP 200 from `/recording-input/NIST-CSF-2.0.pdf`; OpenRouter settings were present. The browser picker can now use the supplied PDF for the recording.
- **Still limited:** the local route accepts text-based/selectable PDF or TXT/Markdown; scanned PDF OCR is unsupported. Python FastAPI/PostgreSQL are unavailable and remain off; the recordable hero API is the local Node/Vite middleware, not the production API. The local endpoint does not persist the uploaded file or run history. Do not present this as a deployed or persistent workflow.
- **Key handling:** user explicitly requested reuse of the already configured key after earlier exposure and re-added it under the `RegDelta_*` environment names. The app supports that name family. The secret was not printed or included in source during this implementation; rotation remains recommended after the recording.

### Citation rejection troubleshooting â€” 2026-11-18

- **Observed:** user's upload request returned HTTP 502 because Gemini produced a citation from PDF page 6 whose punctuation spacing differed from PDF.js extracted text (`CSF Core ,` in extracted text vs `CSF Core,` in the quote). The verifier correctly rejected the entire result at first.
- **Fix:** citation comparison now normalizes Unicode compatibility forms, smart quotes, dash characters, whitespace, and spacing around punctuation/brackets before substring comparison. It does not ignore or remove words. The UI discloses this comparison rule.
- **Recheck:** uploaded the same actual `NIST-CSF-2.0.pdf` again. HTTP 200; Gemini returned English summary, Bangla summary, four actions, and four citations (pages 6, 8, 12, 18); all passed the server-side normalized page-text verifier. Model `google/gemini-3-flash-preview`; 13,703 input tokens; 754 output tokens; reported cost `$0.0038629`; latency 7,193 ms; request ID `gen-1795015153-D69VZSxXEIqYh7cp1sbZ`.
- **Build/runtime:** frontend build passed after the fix. Local page and PDF source both returned HTTP 200.

### Per-run analytics dashboard with Apache ECharts â€” 2026-11-18

- **User request:** present each completed upload/AI run in an analytics dashboard with charts/graphs using ECharts.
- **Delivered:** added Apache ECharts 6.1 using the official tree-shakeable API and lazy-loaded the chart module. After a real model response, the page now displays run KPI cards (pages, draft action count, verified citation rate, latency, provider-reported cost) and three interactive charts: verified citations by PDF page, generated actions grouped by model-suggested owner, and provider-reported input/output token usage. Summary, Bangla summary, actions, source citations, file hash, provider/model, and request metrics remain visible.
- **Data integrity:** all chart series derive from the current API response for the actual uploaded document. No chart has hardcoded values. Captions explicitly say this is one-run output, not a quality/compliance/system-wide score. The displayed 100% citation rate counts only responses the server returned after every citation passed normalized exact-source-page text verification; failed calls still render no dashboard.
- **Verification:** `npm.cmd run build` passed with ECharts split into a lazy chunk; no bundle-size warning. Local page and chart module returned HTTP 200. The user must run/upload a document again to populate charts in their browser; previous live result is not persisted.

### Existing application routes and product inventory restored â€” 2026-11-18

- **User report:** the app appeared to contain only the Regulatory changes page, and `product.md` did not name the existing Tensor modules.
- **Cause:** the unauthenticated local reviewer shell was special-cased only for `#/regulatory`. Clicking another staff route returned to Login. The previous feature components and route handlers were still in `frontend/src/pages` and `frontend/src/main.tsx`; they had not been deleted. API-backed pages nevertheless need FastAPI and PostgreSQL to load their data.
- **Fix:** local Vite development now renders the same staff shell and existing route component for all non-login routes when there is no token. This is a navigation/UI development convenience only; backend endpoints remain protected and may return unavailable/401 errors when the API/database are not running. The bypass is gated by `import.meta.env.DEV` and does not apply to production.
- **Product documentation:** added an â€œExisting application baseline and reuseâ€ inventory to `product.md`, covering Dashboard, review queue, engagements, assurance/testing/import, evidence, remediation, questionnaires/AI drafting, policies, reports, connectors, audit/time economics, snapshots, library, and analytics. It explicitly distinguishes legacy functionality from the new regulatory workflow and records that the new page does not replace existing modules.
- **Next runtime check:** frontend build and direct navigation smoke checks; full data flow remains dependent on starting PostgreSQL and the Python API.

### Original-file analysis moved into the existing FastAPI backend â€” 2026-11-18 (implementation complete; backend runtime unverified)

- **Reason:** user correctly asked whether the upload flow was only frontend work. Before this change, a Vite development middleware parsed uploads and called OpenRouter directly; the existing FastAPI application and its authorization/persistence were bypassed.
- **Backend implementation:** added authenticated `POST /v1/regulatory/analyze-upload` at `backend/tensor_ops/api/routers/regulatory.py` and registered it in the existing FastAPI application. It checks the caller's `ai.run` membership in the selected tenant, applies per-user rate limiting and the existing AI per-job/tenant budget checks, accepts PDF/TXT/Markdown with size/page/text bounds, extracts in memory, and calls the configured provider through the existing `get_provider()` abstraction.
- **Trust and run history:** provider output must satisfy the structured schema and every page citation must match normalized text from that exact source page. Invalid citations fail closed. Successful and provider/validation-failed calls create tenant-scoped `AIRun` records with provider/model, tokens, cost, latency, request ID, status, and a SHA-256 reference; an audit event records safe source metadata. Uploaded bytes and document text are not persisted.
- **Frontend integration:** upload now uses the shared bearer-token API client, sends the selected file/source label/workspace to `/v1/regulatory/analyze-upload`, and only offers workspaces where the authenticated user has `ai.run`. The former `frontend/scripts/regulatory-ai-dev-api.ts` Vite middleware has been removed. Vite proxies `/v1` to the FastAPI server.
- **Credential compatibility:** backend configuration and Compose now accept the existing `TENSOR_OPENROUTER_API` key name alongside RegDelta/OpenRouter aliases, and accept `TENSOR_AI_PROVIDER`/`TENSOR_AI_MODEL` aliases. This preserves the user's existing credential setting without exposing its value to the browser.
- **Verification:** `npm.cmd run build` passed after switching the frontend to the FastAPI route (TypeScript check and production Vite build; ECharts remains lazy-loaded). Backend runtime could not be started or smoke-tested here: Python has no installed interpreter, Docker is unavailable, and PostgreSQL/API ports are not listening. No live FastAPI request or database write is claimed.
- **Current recording requirement:** sign in through the existing local-dev login backed by a running API/database, select a tenant with `ai.run`, upload the actual PDF, then record the returned dashboard. The unauthenticated development navigation shell has no tenant/auth context and is not sufficient for this upload flow.
- **Status boundary:** this completes the upload flow's backend integration in code, not the full RegDelta product phases. NIST framework-change detection, crosswalk-scored precision/recall, approval workflow, GitHub issue creation, and measured abstention remain separate work. The prior Vite live-call entries document historical behavior before the middleware was removed; they are not the current upload API architecture.

### Entry template â€” copy for each completed phase

#### Phase N â€” [phase name]

- **Status:** Complete / Partial / Blocked
- **Owner:** [name]
- **Completed on:** [YYYY-MM-DD]
- **Context:** [why this phase matters to the RegDelta workflow]
- **Delivered:** [features, decisions, and changed files]
- **Acceptance evidence:** [criterion â†’ concrete evidence/result]
- **Verification performed:** [commands/manual walkthroughs and outcomes; state â€œnot runâ€ when applicable]
- **Measurements:** [value, sample size, method, pricing date if relevant]
- **Decisions/deviations:** [what changed from product.md and why]
- **Known gaps/risks:** [remaining work and owner]
- **Next phase:** [phase and immediate next action]
- **Product spec changed?:** [No / Yes â€” summarize and update product.md]

### 2026-11-18 â€” Temporary email/password sign-in for demo

- **User request:** replace the confusing disabled-development-sign-in message with an ordinary email/password screen, supporting different existing account roles and a Render demo deployment.
- **Delivered:** `frontend/src/pages/Login.tsx` now submits email/password to `POST /v1/auth/login`. The backend validates the email against `RegDelta_DEMO_CREDENTIALS` using constant-time comparison, loads the active account from PostgreSQL, and derives role and tenant permissions from existing database memberships. The client cannot select or escalate its own role.
- **Deployment gate:** `RegDelta_DEMO_AUTH_ENABLED=true` explicitly enables this temporary password mode outside local/test. Production OIDC remains the default whenever that flag is false. Production demo mode requires a 32+ character `RegDelta_DEV_JWT_SECRET`, a non-empty JSON `RegDelta_DEMO_CREDENTIALS` map, and the existing production `RegDelta_SECRETS_KEY`; it does not claim MFA and issues tokens with MFA false. Use only for the prototype; replace it with a real OIDC identity provider before client use.
- **Local demo accounts:** synthetic database users are mapped in the ignored local `.env`; a shared local-only demo password is configured there. The value is intentionally omitted from this tracked report. Roles remain database-owned.
- **Port:** `backend/run-local.ps1 -ApiPort 8001` starts the API on 8001; Vite proxies API requests to that port. Port 8000 was occupied by an earlier stale local process.
- **Acceptance evidence:** Neon query `select 1` succeeded. API `/healthz`, `/readyz`, `/v1/dev/users` returned 200. Password login succeeded for a staff delivery lead (`is_staff=true`, four memberships) and client account (`is_staff=false`, `client_admin` membership). `/v1/me` returned correct role context; bearer token was not printed. Backend `compileall` passed. Frontend TypeScript/Vite production build passed (632 modules; exit code 0).
- **Limitations:** the temporary demo password flow is not MFA or production identity management. On Render, add the explicitly gated variables as secret environment variables; do not commit them. Staff token has `mfa=false`, so MFA-protected privileged actions remain blocked.
- **Next:** deploy API and frontend, configure Render secrets for temporary demo auth (or OIDC), and run the original document upload flow after deployment.

### 2026-11-18 â€” Citation verification recovery for PDF uploads

- **Issue reproduced:** the real Gemini upload of the public NIST CSF 2.0 PDF returned HTTP 502 because a generated quotation on page 8 did not match extracted page text. The server correctly refused to show an unverified result.
- **Fix:** `backend/tensor_ops/api/routers/regulatory.py` now preserves PDF line breaks and normalizes line-wrap hyphenation and Unicode typography. If a model quote is still near-verbatim, the verifier may align it only to the matching contiguous token window (minimum 10 tokens, at least 72% contiguous anchor, at least 94% token similarity) and replaces the model quote with the exact source substring. A clearly different/fabricated quote is still rejected. On citation mismatch, the backend makes at most one budget-checked Gemini repair call using only that page text plus the prior draft; the final full result is revalidated. Combined tokens, latency, request IDs, and cost are recorded for the AI run.
- **UI disclosure:** citation panel now explains line-wrap normalization and that repaired quotes are exact extracted source excerpts.
- **Live acceptance:** uploaded `NIST-CSF-2.0.pdf` as Sample Public Data through FastAPI with the real `google/gemini-3-flash-preview` provider. Result returned HTTP 200 with 32 extracted pages, 4 verified citations, English and Bangla summaries, 11,676 ms latency, reported cost `$0.007635`. Content and auth token were not printed. The output is still marked DRAFT / human review.
- **Verifier checks:** reproduced a wrapped-word PDF source (`high-` + newline + `level`), confirmed a one-token quote typo is corrected to an exact extracted substring, and confirmed a fabricated citation is rejected.
- **Build:** Python compile passed; frontend production build passed (632 modules, exit 0).
- **Limitation:** citation text verification proves the quote appears in the cited page; it does not independently prove that the model's `supports` explanation is semantically correct. Human review remains required.

### 2026-11-18 â€” Restore the RegDelta change-to-policy impact workflow

- **Product correction:** the single-document summarizer did not implement the product plan's main problem/solution. The target is to compare the NIST CSF 1.1â†’2.0 change crosswalk with a client policy and show what is covered, missing, potentially conflicting, and what an agency can fix. The regulatory page now follows this flow.
- **Implemented:** the backend loads the bundled public NIST transition crosswalk (211 rows), deterministically ranks up to 12 policy-relevant candidates, and sends those real before/after requirements plus uploaded/pasted policy text to the configured live model. Model results include `Evidence found`, `Evidence missing`, `Potential conflict`, or `Needs human review`, a rationale, confidence, draft policy change, remediation task, and Bangla work summary. All are clearly drafts.
- **Evidence behavior:** NIST old/new requirement text comes from the source crosswalk. Policy quotes are verified against the uploaded/pasted policy; an invalid/missing quote downgrades that finding to Needs human review, while the rest of the analysis remains visible. It no longer fails the entire analysis because one citation is unverifiable. No compliance conclusion is produced.
- **Input/UI:** added a clearly labeled synthetic access policy at `frontend/public/recording-input/Sample-Client-Access-Policy.md`; the Regulatory changes page can load it or accept an authorized client policy PDF/TXT/Markdown. It shows a per-run ECharts status/change-type dashboard, before/after requirements, evidence, proposed policy updates, and agency tasks. The shortlist count is visible (e.g. 12/211); it is not represented as full recall.
- **Deployment sources:** copied the crosswalk into `backend/tensor_ops/content/regulatory/nist_csf_11_20_crosswalk.json` so FastAPI does not depend on frontend imports. Source references and hashes remain in the data file.
- **Verification:** Python compile passed, TypeScript/Vite production build passed (633 modules, exit 0), FastAPI OpenAPI exposes `/v1/regulatory/analyze-impact`, frontend and synthetic-policy URL returned HTTP 200.
- **Live-model status:** a real attempt with the sample policy was rejected by OpenRouter with HTTP 402 (billing/credit limit). No AI result was fabricated. Provider errors now distinguish HTTP 402 billing/credits from a citation-verification issue. Re-run after the OpenRouter account has available credits to verify the new impact schema end-to-end.
- **Known scope limit:** this prototype assesses the 12 highest lexical-relevance candidates from 211 crosswalk rows in one call. It does not claim to have mapped all 211 or measured recall. Full pagination/batch review and human approve/edit/reject remain later product phases.

### 2026-11-18 â€” Show the seven-step workflow in the Regulatory changes page

- **Delivered:** replaced the generic in-memory upload/privacy paragraphs with an always-visible, numbered seven-step workflow panel. The panel updates based on whether an analysis result exists.
- **Truthful run status:** Detect/ingest displays source/policy readiness; Compare displays the current policy-relevance shortlist (12 of 211) as partial; Map, Draft, and Verify show run outcomes; Human approval is explicitly pending/not connected to these findings; Act is explicitly not triggered because approved GitHub issue creation is not connected.
- **Trust boundary:** UI explicitly says all output is DRAFT, does not claim all seven steps are implemented, and explains that step 6â€“7 remain human-controlled gates. This follows `product.md`; it avoids claiming approval or external issue creation that the current workflow has not completed.
- **Verification:** frontend build passed (633 modules, exit 0); backend compile passed.

### 2026-11-18 â€” Clarify policy input and workspace selector

- Collapsed the optional paste-policy editor by default; policy-file upload is the primary input. The synthetic sample action opens the editor after loading so the sample text can be inspected/edited. Added explicit â€œOr paste policy text insteadâ€ language.
- Applied theme tokens to the policy textarea so dark mode no longer renders a bright white field.
- The prior single-workspace dropdown was not a role selector; it scoped the analysis to one tenant. Replaced it with a read-only workspace scope label when there is exactly one accessible workspace; the selector appears only when the user has multiple workspaces.
- Frontend production build passed (633 modules, exit 0).

### 2026-11-18 â€” Demo recording script

- Created `video_script.md` with a 90-second, nine-shot walkthrough aligned to the current regulatory-impact screen and `video_captions.srt` with Bangla captions.
- Script includes the requested Bangla summary at 00:52 for five seconds and a second showing inside the full result, plus source/crosswalk, impact map, DRAFT recommendations, quote verification, human approval gate, GitHub action gate, and actual run metadata.
- Calls out the 12/211 candidate shortlist and does not claim approval/GitHub integration. Preflight says to wait for a successful real model run; HTTP 402 must not be replaced with a fake answer.

### 2026-11-18 â€” Preserve upstream AI payment status

- Confirmed the `.env` OpenRouter key is accepted, but the account credit endpoint currently reports zero available balance; the key's remaining spending cap is not account credit.
- Updated provider/API error handling so upstream OpenRouter HTTP 402 and 429 are passed through with their actual status rather than being mislabeled as HTTP 502. Backend compile passed.
- The live AI flow remains blocked until OpenRouter account credits are available; no fallback or canned response is used.

## OpenRouter free model configuration — 2026-11-18
- Selected the fixed Google Gemma 4 31B free endpoint (google/gemma-4-31b-it:free) for multilingual policy impact analysis and Bangla summaries; no random model routing.
- OpenRouter documents this model as free, multilingual (140+ languages), and JSON-mode capable; it does not enforce JSON Schema, so the provider adapter requests JSON mode and the API continues to validate outputs and source quotes before displaying results.
- Live end-to-end verification is pending after backend restart.

### Live check after selecting the fixed free endpoint
- Backend /readyz: HTTP 200 (
eady). Frontend on port 5173: HTTP 200.
- One OpenRouter request to google/gemma-4-31b-it:free returned HTTP 429 (rate limited) before a completion; no draft/result was created. No repeated retries were sent, to conserve the free endpoint's limits.
- End-to-end policy analysis still needs a successful provider request and the user's real policy file. Do not present the smoke check as a client result.

### Deterministic NIST framework comparison — 2026-11-19
- Generated the full CSF 1.1 (108 subcategory) and CSF 2.0 (106 subcategory) source inventories from the checked-in official NIST workbook inputs and copied them into the backend source pack.
- Added a code-only compare endpoint: Unicode/whitespace normalization, stable-ID matching, token-set overlap scores, Hungarian one-to-one assignment, grouped split/merge detection, and word-level diffs. Mid-range matches are explicitly marked unclear; comparison makes no model call.
- The current measured lexical baseline against the NIST OLIR subcategory relationship crosswalk (n=11,448 possible pairs; 155 gold relationships) produced precision 56.0% (28/50) and recall 18.1% (28/155); this is an initial baseline and Phase 2 is not complete.
- The Regulatory changes screen now displays code comparison counts, measured precision/recall, unclear count, and inspectable section/word diffs before any client policy AI request.
- Added 
ender.env.example with the Render variable names and safe placeholders; it contains no credentials. Free Gemma compatibility uses JSON mode while response content and quotes remain code-validated.
- Local build/endpoint verification is pending.

### Borderline comparison review is model-scoped — 2026-11-19
- The policy-impact model request now also receives only the deterministic comparator's mid-range (unclear) section pairs for optional type labeling; non-borderline framework classifications are not sent for model relabeling.
- Classification labels returned by the model are applied only when both IDs match an input borderline pair and the label is in the allowed set. Missing/unresolved/invalid labels remain unclear for human review.
- The initial public comparison endpoint remains code-only and returns all NIST section results without an AI call.


### Verification — 2026-11-19
- 
pm.cmd run build completed successfully (TypeScript check and Vite production build; 633 modules). Backend compileall passed.
- FastAPI GET /v1/regulatory/framework-comparison returned HTTP 200 with 108 old and 106 new sections, 164 detected changes, precision 0.5600, recall 0.1806 against 155 NIST OLIR gold relationships (n=11,448 possible old/new pairs). The PR.AC-1 → PR.AA-01 example is correctly kept in the borderline set at 0.625 similarity for model/human review.
- FastAPI /readyz returned HTTP 200 after starting with Neon network access. OpenRouter previously returned 429 for the free model; no policy analysis/draft has been claimed from that attempt.

### Gate code-comparison results behind policy input — 2026-11-19
- Removed automatic comparison loading on page open. The framework comparison API is now fetched only after a policy file is selected or when the user submits pasted policy text.
- Hide the code comparison panel until a policy file or at least 30 characters of policy text is present. Step 2 now says it is waiting for policy input instead of presenting results immediately.
- Frontend TypeScript/Vite build passed (633 modules).
### Uploaded input must drive comparison — 2026-11-19
- Replaced the preloaded framework comparison screen with a document-first analyzer. It now sends the user-selected PDF to an authenticated backend endpoint and keeps the comparison panel empty until PDF extraction and CSF 2.0 section parsing finish.
- Backend validates that the uploaded document is a complete text-extractable NIST CSF 2.0 PDF, extracts its 106 section descriptions, fingerprints the uploaded bytes, and compares those extracted sections against the official bundled CSF 1.1 source using the deterministic code engine. Incomplete or unsupported uploads return an error with no comparison.
- AI summary/action generation now submits the same selected PDF to `/v1/regulatory/analyze-upload`; no result is rendered until a real model response and citation validation succeed. Provider failures remain visible as errors and produce no fabricated summary/actions/citations.
- Updated `video_script.md` to show the actual file-derived flow and to prohibit claims of successful AI output while OpenRouter returns HTTP 429. Approval and GitHub actions are explicitly described as unimplemented in this flow.
- Frontend production build passes. Backend compile and live endpoint verification are pending; the current observed OpenRouter free-model response is HTTP 429, so a successful live AI summary/Bangla result is still not verified.
### Live upload-driven comparison verification — 2026-11-19
- FastAPI is running on local port 8004 to avoid stale API listeners on 8002. Vite at port 5173 proxies `/v1` and `/healthz` to 8004; the backend runner loads project-root `.env` values ahead of inherited shell values for reproducible local configuration.
- Verified backend `/readyz` HTTP 200, new route in live OpenAPI, and Vite proxy. Authenticated `POST /v1/regulatory/compare-framework-upload` with the repository's real `NIST-CSF-2.0.pdf` returned HTTP 200: filename `NIST-CSF-2.0.pdf`, 32 pages, 106 uploaded sections, and 165 code-detected findings; metrics for this uploaded file were precision 0.5306 and recall 0.1677 against filtered NIST OLIR relationships.
- The frontend only renders those code results after the backend has parsed the selected upload. Before file selection, the comparison panel is empty. The same selected PDF is sent to the separate AI summary endpoint.
- No additional AI request was made because the current free OpenRouter endpoint has already returned HTTP 429. No English/Bangla summary, action items, or citations are claimed as generated. The English video script says to record those only after a successful real response.

### Free Gemini Integration & Docker Build Fix — 2026-11-19
- **Status:** Complete & Verified
- **Context:** Deploy failed during Docker build on Render (`ENOENT: no such file or directory, open '/backend/tensor_ops/content/regulatory/nist_csf_11_20_crosswalk.json'` in `scripts/build-nist-regulatory-data.cjs:136`). Also, user experienced HTTP 429 rate limits on OpenRouter and requested a permanent $0/free solution with Gemini.
- **Changes Made:**
  - `frontend/scripts/build-nist-regulatory-data.cjs`: Guarded the backend crosswalk write path with `fs.existsSync(path.dirname(backendData))`. During isolated Docker frontend builds where only `frontend/` is mounted, it avoids failing with ENOENT while still generating `frontend/src/data/nistRegulatoryData.json`.
  - `backend/tensor_ops/ai/provider.py`: Added `GeminiProvider` using Google GenAI SDK (`google-genai`). Implemented schema cleaning for Gemini's response_schema dialect and automatic exponential backoff retry on transient 503/429 errors.
  - `backend/tensor_ops/config.py`: Added `gemini` to allowed providers (`ai_provider`), added `gemini_api_key`, defaulted model to `gemini-3.1-flash-lite`, and added dynamic dotenv reload.
  - `backend/requirements.lock`: Added `google-genai==3.5.0`, `google-auth==2.62.2`, `python-dotenv==1.2.4`, `tenacity==9.1.4`, `websockets==17.4`, `requests==2.34.2`, `urllib3==2.8.0`, `charset-normalizer==3.5.2` so Docker/Render builds install all required modules.
  - `frontend/src/pages/RegulatoryAnalyticsCharts.tsx` & `RegulatoryDocumentAnalyzer.tsx`: Removed hardcoded "OpenRouter" strings in favor of generic/configured model terminology.
  - `video_script.md` & `video_captions.srt`: Streamlined into a punchy, 5-shot 60-second walkthrough covering upload ingestion, deterministic code compare, live Gemini multilingual analysis (English + Bangla), deterministic quote verification, and audit telemetry.

- **Verification:**
  - `npm run build` in `frontend/` succeeded with 0 errors.
  - Backend `POST /v1/regulatory/analyze-upload` verified live with HTTP 200 (returned verified citations, Bangla summary, English summary, and draft actions).
  - Backend `POST /v1/regulatory/analyze-impact` verified live with HTTP 200 (12 candidate NIST CSF transitions evaluated against client policy with change classifications).

### Restore local sign-in after Neon provisioning — 2026-11-19
- Diagnosed the reported `POST /v1/auth/login` HTTP 500: the API reached Neon, but the configured database had no application schema (`users` relation missing), so login and user lookup raised a database error.
- Applied Alembic migrations to head (`0003`) and seeded the requested synthetic local demo users, memberships, and roles using the project seed command. No credentials are recorded in this update.
- Changed the Vite development proxy to use `127.0.0.1:8004` explicitly, avoiding `localhost` address-family ambiguity. The local API is running on port 8004 and reads project `.env` values ahead of inherited shell settings.
- Verified `/readyz` HTTP 200, `/v1/dev/users` HTTP 200, login through `http://127.0.0.1:5173/v1/auth/login` HTTP 200, and `/v1/me` for the staff account with three workspaces and `ai.run` access. The previous HTTP 500 is resolved.
### Submission-video criteria clarified — 2026-11-19
- Replaced the prior five-shot draft with the user-provided nine-shot target: source check, CSF change list, labelled sample-policy impact, DRAFT quotes, verifier, Bangla summary (five-second insert at 00:52 and repeated in the full result), human decisions, GitHub issues, and actual run log.
- Added 02:22 model/results and 02:30 baseline-to-target KPI cards. Every unmeasured value remains TBA; no invented baselines, targets, model metrics, cost, or latency.
- Tagline `শনাক্ত করুন • যাচাই করুন • মেনে চলুন` is marked pending review by a Bangla speaker.
- Recorded a production gate: the current upload-and-summary UI cannot truthfully produce the entire requested nine-shot flow. Source polling, the sample-policy impact-map UI, regulatory approve/edit/reject, and GitHub issue creation remain unavailable; AI output is also currently rate-limited (OpenRouter 429). The script is a target storyboard, not a claim those shots have been recorded.

### Team CrossOrigin Attribution Updated — 2026-11-19
- **Status:** Complete
- **Context:** User requested updating the project `README.md` to document Team CrossOrigin and its members and roles.
- **Changes Made:**
  - Added `## 👥 Team CrossOrigin` section to [`README.md`](README.md) listing:
    - Saobia Islam (Team Lead, AI/ML)
    - Rafat Abdullah Pantho (Backend)
    - Sadman Saqib (Backend)
    - Farhana Rahman (Frontend)
    - Abrar Jahin (Business Analyst)
    - Mohammad Rahman, Senior Dev Lead at Telus Communications (NRB) (guided as Technical Lead)
- **Verification:** Read back `README.md` to ensure exact phrasing and layout.

### Configurable document-summary provider fallback

- **Date** — 2026-12-05
- **Status** — Implemented. A live deployment test is pending.

#### Context

OpenRouter rate limits and temporary availability errors could end AI Summary after the primary provider's retries. Add a second option for this workflow without changing how other AI workflows select providers.

#### Changes Made

Added one optional backup provider and model for `POST /v1/regulatory/analyze-upload`. The existing primary is still tried first. A rate limit, temporary outage, or classified timeout on initial generation can trigger the configured backup.

#### Reasoning

An explicit second provider lets operators choose a different quota and review which services may receive extracted document text. Reusing the existing adapters and citation verifier keeps the response contract and evidence checks consistent.

#### Files Affected

- `backend/tensor_ops/config.py` and `backend/tensor_ops/ai/provider.py` load and validate backup settings and make the existing provider adapters selectable per attempt.
- `backend/tensor_ops/api/routers/regulatory.py` selects the backup and records the outcome of each provider attempt.
- `.env.example` and `render.env.example` explain the opt-in settings.
- `backend/tests/test_ai_and_review.py` covers primary success, fallback success, two provider failures, a billing error, and invalid backup citations.
- The pre-existing budget test now patches the settings loaded by the AI task. Editing a detached settings instance stopped exercising the cap after settings began reloading on demand.

#### Technical Details

Set `RegDelta_DOCUMENT_FALLBACK_PROVIDER` and `RegDelta_DOCUMENT_FALLBACK_MODEL`, plus the backup provider's existing credential setting. The providers must differ. RegDelta checks the configured budgets again before sending the backup request and records an `AIRun` per provider attempted. Set shared price estimates to cover both providers when billed. The successful provider and model are returned in the existing response metadata. Citation repair, if needed, runs on the provider that returned the draft.

#### Impact

AI Summary can recover from a transient primary-provider failure when the backup is configured and succeeds. Billing, credentials, and invalid model output follow their existing error paths. Other workflows keep using the global primary. No database migration or frontend change is required.

#### Verification

All five fallback scenarios passed through the API harness with PostgreSQL and scripted providers. After correcting the existing budget test setup, all 100 backend tests passed. Live provider failover and deployment remain unverified.

#### Remaining Issues / Next Steps

Set the backup model and credentials on the deployed backend and run AI Summary against the public NIST CSF 2.0 PDF. Verify that the displayed provider is the one that completed the run.

### Build and CI fixes for the AI Summary pull request

- **Date** — 2026-12-05
- **Status** — Local build and dependency audits passed. Hosted deployment is pending.

#### Context

The repo root had no `npm run build` script. The frontend build passed from its own directory, but GitHub Actions stopped at the npm dependency audit and Python lint checks before the container job could run.

#### Changes Made

Added a root build command that installs the locked frontend dependencies and invokes the frontend build. Updated SheetJS to its upstream 0.20.3 release and normalized whitespace in OLIR spreadsheet headers. Applied the Python lint fixes and updated the vulnerable `pypdf` and `dnspython` pins. Aligned the CI database username with PostgreSQL's lowercase role and used a lowercase image tag in the container job.

#### Reasoning

The root command matches the maintainer's requested invocation. Keeping TypeScript and Vite in the install works when the deployment sets `NODE_ENV=production`. The SheetJS upgrade normalizes workbook line endings differently, so header normalization preserves the existing NIST data.

#### Files Affected

- `package.json`, `frontend/package.json`, and `frontend/package-lock.json` define the root build and the patched SheetJS dependency.
- `frontend/scripts/build-nist-regulatory-data.cjs` normalizes OLIR column headers before reading relationships.
- `Dockerfile` uses the current Node 22 Alpine image to satisfy PDF.js, applies available Debian updates, and removes pip from the runtime image after installing the locked dependencies.
- `.github/workflows/ci.yml` uses the actual app role, a lowercase Docker image name, and a commit-pinned Trivy v0.36.0 action. GitHub could no longer resolve the previous action reference.
- `backend/requirements.lock` pins `pypdf` 6.21.4 and `dnspython` 2.9.2. The remaining backend edits resolve lint findings.

#### Technical Details

SheetJS is pinned to the upstream tarball with integrity recorded in the npm lockfile. The CI audits and existing database privilege boundaries are retained.

#### Impact

A clean checkout supports `npm run build` at the repository root and writes the frontend bundle to `frontend/dist`. The build continues to generate the same NIST data apart from the generation timestamp.

#### Verification

Ran a clean root production build under Node 22, confirmed the generated dataset matches the previous generator output apart from its timestamp, and passed both dependency audits. Python lint, SAST, migration upgrade–downgrade–upgrade, all 100 backend tests, and the held-out AI safety evaluation passed locally. GitHub also passed frontend, backend, secrets, and the Docker build. Trivy then reported fixable Debian packages and Python libraries bundled with pip, which the Dockerfile now addresses.

#### Remaining Issues / Next Steps

Review the updated GitHub checks and retry the hosted deployment. The Render build log was unavailable from this account.

### Generate fresh PostgreSQL credentials for CI

- **Date** — 2026-12-05
- **Status** — CI configuration updated. GitGuardian confirmation is pending.

#### Context

GitGuardian reported a generic password in the GitHub Actions workflow after the build checks passed. The backend test job used a fixed password for its disposable PostgreSQL service.

#### Changes Made

The backend job creates two random, masked passwords, starts PostgreSQL on the runner's loopback interface, creates the restricted application role, and sends both connection URLs to later steps through `GITHUB_ENV`. A cleanup step removes the test container.

#### Reasoning

Per-run credentials keep reusable passwords out of the workflow and preserve password authentication and row-level security during integration tests.

#### Files Affected

- `.github/workflows/ci.yml` starts the test database and generates its credentials at run time.

#### Technical Details

The owner and application roles use separate hexadecimal passwords. The setup waits for PostgreSQL's TCP listener before creating the application role. The test database is local to the GitHub runner.

#### Impact

Only the GitHub integration test setup changes. Deployed database configuration is independent.

#### Verification

Validated workflow YAML and setup shell syntax locally. GitHub Actions will exercise database connectivity and migrations.

#### Remaining Issues / Next Steps

Check the GitGuardian status on the updated pull request. GitGuardian may continue to report the old test fixture in earlier commits. The repository owner can confirm and resolve that incident in GitGuardian.

### Ollama local provider with automatic cloud fallback & AI summary #2 upgrade

- **Date** — 2026-12-06
- **Status** — Implemented and verified locally (unit tests, AI safety evals, Ruff lint, and frontend build passed; full PostgreSQL-backed integration suite requires a local `RegDelta_test` Postgres instance).

#### Context

1. Needed local-first LLM inference via Ollama (`RegDelta_AI_PROVIDER=ollama`) with automatic graceful fallback to configured cloud API providers (`openrouter`, `anthropic`, or `gemini`) when Ollama is unavailable, has no chat models, or fails mid-request.
2. Issue "AI summary #2": `POST /v1/regulatory/analyze-upload` produced generic summaries because it did not receive the deterministic framework comparison metrics or detected section changes.

#### Changes Made

- **Ollama Provider & Cloud Fallback:**
  - Added `ollama_base_url` (`RegDelta_OLLAMA_BASE_URL`, default `http://localhost:11434`) and `ollama_model` (`RegDelta_OLLAMA_MODEL`, optional) in `backend/tensor_ops/config.py`, and allowed `ollama` in `Settings.validate()`.
  - Added `probe_ollama_model()`, `OllamaProvider`, and `_resolve_cloud_fallback()` in `backend/tensor_ops/ai/provider.py`. On `get_provider()`, Ollama's `/api/tags` is probed with a short timeout (2s), filtering out embedding-only models (`embed`, `minilm`, `bge-`, `e5-`) and preferring `gemma4:12b` or `qwen3.5:9b` when `RegDelta_OLLAMA_MODEL` is unset.
  - `OllamaProvider.generate_structured()` calls `/api/chat` with `"format": req.schema` and `"stream": false`, returning `AIResult(provider="ollama", reported_cost_usd=0.0)`. If Ollama is unreachable, times out, has no chat models, or hits a connection error during generation, it automatically falls back to the configured cloud API provider.
  - Updated `AIRun` tracking in `backend/tensor_ops/api/routers/regulatory.py` to record `run.provider = result.provider` so runtime fallback accurately reflects the provider that completed the call.
- **AI Summary #2 (Specific Change Locations + Natural-Language Metrics):**
  - Added `_format_comparison_context()` and optional `comparison_context` form field on `POST /v1/regulatory/analyze-upload` in `backend/tensor_ops/api/routers/regulatory.py` (with automatic on-the-fly CSF 2.0 comparison fallback if `comparison_context` is omitted).
  - Updated `OUTPUT_SCHEMA` descriptions and `analyze_upload` system prompt (`prompt_version="regulatory-upload-v2"`) so both English `summary` and `bangla_summary` explicitly pinpoint exact changed framework section IDs (e.g., `GV.OC-01`, `PR.AA-01`), affected policy/control areas and change types (`Added`, `Changed`, `Split`, `Merged`, `Removed`), and translate deterministic metrics (precision, recall, unclear matches, and change counts) into clear natural-language prose.
  - Preserved the Python exact-quote verifier (`_exact_source_quote` and `_validate_result`) untouched.
- **Frontend (`frontend/src/pages/RegulatoryDocumentAnalyzer.tsx`):**
  - Sends serialized comparison `metrics`, `counts`, and top prioritized `changes` in `comparison_context` when calling `/v1/regulatory/analyze-upload`.
  - Surfaces the active provider badge (`LOCAL OLLAMA` / provider + model) in the result header, pipeline step 03 badge, and run footer (`$0.000000 (local)` for Ollama) while keeping `DRAFT · HUMAN REVIEW REQUIRED` intact.

#### Reasoning

Probing `/api/tags` before constructing `OllamaProvider` and attaching a cloud fallback provider directly on the instance handles both startup unavailability and mid-run daemon stops without duplicating retry/budget logic. Passing a compact, prioritized comparison slice keeps prompts token-efficient while grounding summaries in deterministic section IDs and metrics.

#### Files Affected

- `backend/tensor_ops/config.py`: Added `ollama_base_url`, `ollama_model`, and `ollama` provider validation.
- `backend/tensor_ops/ai/provider.py`: Added `probe_ollama_model`, `OllamaProvider`, `_resolve_cloud_fallback`, and `get_provider` fallback logic.
- `backend/tensor_ops/api/routers/regulatory.py`: Added `_format_comparison_context`, `comparison_context` form input, upgraded `OUTPUT_SCHEMA` and `regulatory-upload-v2` prompt, and synced `run.provider` with `result.provider`.
- `frontend/src/pages/RegulatoryDocumentAnalyzer.tsx`: Attached `comparison_context` to upload analysis requests, preserved multi-line summary formatting, and displayed active `ollama` / cloud provider badges.
- `backend/tests/test_ai_and_review.py`: Added unit tests for `OllamaProvider` structured output/model selection, fallback on unreachable/embedding-only/empty models, runtime connection fallback, and `comparison_context` injection.
- `.env.example`: Documented `RegDelta_OLLAMA_BASE_URL` and `RegDelta_OLLAMA_MODEL`.

#### Verification

- `ruff check` on all 4 modified Python files: passed with 0 errors.
- `pytest --noconftest tests/test_ai_and_review.py -k "ollama or anthropic or schemas" -q`: 7 passed.
- Direct Python smoke test of `_format_comparison_context` and `_validate_result`: passed.
- `python -m evals.run_evals` in `backend/`: passed (10/10 heldout cases, `output_validity=1.0`, `citation_validity=1.0`, `injection_detection=1.0`, `adversarial_rejection=1.0`).
- `npm run build` in `frontend/`: passed (`tsc --noEmit` + Vite production build, 45 modules transformed).
- Full `pytest tests -q` in `backend/`: blocked by `conftest.py` session fixture requiring a local PostgreSQL test server (`/tmp/.s.PGSQL.5432`, not running in this environment).

#### Remaining Issues / Next Steps

Run the full PostgreSQL-backed `pytest tests -q` suite in an environment with the local `RegDelta_test` PostgreSQL server running (or CI), and smoke-test live local Ollama inference with `gemma4:12b` or `qwen3.5:9b` against `NIST-CSF-2.0.pdf`.



### Full Regulatory Workflow Audit (Steps 1–6) & Multi-Provider AI Upgrade

- **Date:** 2026-12-06
- **Status:** Implemented and verified locally (unit tests, AI safety evals, NIST OLIR lexical baseline, Ruff lint, and frontend production build passed; PostgreSQL-backed integration tests require a running local `RegDelta_test` Postgres server).

#### Context
Audited the RegDelta codebase end-to-end against the TensorSec Team Brief & Plan across Steps 1–6, multi-provider AI failover (local Ollama + OpenRouter, Gemini, and Anthropic with per-provider model selection), client profile personalization, AI Summary #2 and AI Summary Checker improvements, persistent human approval/rejection loops, and UI guardrails (`DRAFT`, `SAMPLE`, Bangla `1.75×`, and prohibited `"compliant"`/`"certified"` wording checks). External GitHub issue creation is explicitly out of scope; `GitHubConnector` remains strictly read-only (`validate_connection`, `sync`, `health_check` only) per `AGENTS.md` and `docs/THREAT_MODEL.md`.

#### Changes Made
1. **Multi-Provider AI Routing & Fallback Chain (`config.py`, `ai/provider.py`):**
   - Added per-provider model settings (`RegDelta_OPENROUTER_MODEL`, `RegDelta_GEMINI_MODEL`, `RegDelta_ANTHROPIC_MODEL`), ordered fallback chain (`RegDelta_AI_FALLBACK_CHAIN`), and `1.5s` default Ollama `/api/tags` probe timeout.
   - Added `FallbackChainProvider`, `list_ollama_chat_models()`, `resolve_cloud_fallbacks()`, `describe_available_providers()`, and per-request `provider_override`/`model_override` support in `get_provider()`.
   - Added `GET /v1/regulatory/ai-providers` so the UI displays configured/reachable local and cloud providers and selectable models without exposing credentials.
2. **Step 1 — Autonomous Version Detection (`models.py`, `0004_regulatory_workflow.py`, `services/regulatory_watch.py`, `jobs/handlers.py`, `regulatory.py`):**
   - Added tenant-scoped, RLS-protected `regulatory_watch_sources` table and `RegulatoryWatchSource` model.
   - Implemented `check_watch_source()` and `ensure_default_watch_source()` supporting `bundled`, `folder`, and `url` sources with SHA-256 diffing against `last_sha256` and `audit_events` logging.
   - Registered `@handler("regulatory_watch")` in `jobs/handlers.py` and added `GET/POST /v1/regulatory/watch-sources` and `POST /v1/regulatory/watch-sources/check`.
3. **Step 2 — Deterministic + LLM-Assisted Diff Engine (`services/regulatory_compare.py`, `regulatory.py`):**
   - Verified all 7 change types (`Added`, `Removed`, `Changed`, `Reworded`, `Renumbered`, `Split`, `Merged`) and confirmed strict isolation of the 211-row NIST OLIR crosswalk from comparison inputs.
   - Added `resolve_unclear_matches()` to send only borderline `unclear` pairs to the AI model, recording `classification_source="model"` and updating `counts`/`unclear_count`, wired via `resolve_unclear=true` on `/v1/regulatory/compare-framework-upload`.
4. **Steps 3–5 — Client Policy Mapping, Profile-Aware Drafting, AI Summary #2 & AI Summary Checker (`regulatory.py`):**
   - Added `GET /v1/regulatory/policies` returning workspace `Policy` records plus the visibly labelled `SAMPLE` policy (`Sample-Client-Access-Policy.md`).
   - Added client profile fields (`client_industry`, `policy_tone`, `jurisdiction`, `preferred_language`) to `/v1/regulatory/analyze-upload` and `/v1/regulatory/analyze-impact`.
   - Upgraded `/v1/regulatory/analyze-impact` to verify both `regulation_quote` and `policy_quote` verbatim, compute `quote_verify_rate`, auto-abstain low-confidence (`< 0.55`) or zero-quote items to `needs_human_review`, and persist findings in `regulatory_findings`.
   - Added deterministic `_check_summary_quality()` (AI Summary Checker) to sanitize prohibited `"compliant"`/`"certified"` phrasing, verify section-ID grounding against comparison diffs, verify quotes, and guarantee natural-language precision/recall/count explanations in English and Bangla.
5. **Step 6 — Persistent Human Approval/Rejection Loop (`models.py`, `0004_regulatory_workflow.py`, `regulatory.py`):**
   - Added tenant-scoped, RLS-protected `regulatory_findings` table (`RegulatoryFinding`, with zero external issue-tracker columns).
   - Added `GET /v1/regulatory/findings` and `POST /v1/regulatory/findings/{finding_id}/decision` supporting persistent `approve`, `edit`, and `reject` (requiring reviewer comment and re-triggering Step 4 drafting with reviewer feedback), with append-only `audit_events` logging.
   - Step 7 external actions are not triggered automatically; `GitHubConnector` remains strictly read-only for evidence snapshots, and approved findings can be exported locally as Markdown.
6. **Frontend Workbench & Guardrails (`RegulatoryDocumentAnalyzer.tsx`, `regulatory-changes.css`):**
   - Wired Step 1 watched-source bar, AI provider/model selector, Client Profile controls, Step 2 `resolve_unclear` toggle, AI Summary Checker verification pills, `DRAFT` (`--warning`) and `SAMPLE` (`--brand-red-text`) badges, Bangla `lang="bn"` with `Noto Sans Bengali` at `1.75×` line-height, and Steps 3–6 persistent **Approve · Edit · Reject** queue (exact `design.md` order) with local Markdown export for approved actions.

#### Reasoning
Separating per-provider model defaults prevents cross-provider model-ID mismatches during failover (e.g., passing an OpenRouter slug to Gemini). Persisting regulatory findings and watch sources in RLS-protected PostgreSQL tables with append-only `audit_events` closes the Step 1 and Step 6 durability gaps while keeping external write integrations out of scope and preserving `GitHubConnector` as strictly read-only.

#### Files Affected
- `backend/tensor_ops/config.py`: Per-provider model defaults, `ai_fallback_chain`, and `regulatory_watch_dir`.
- `backend/tensor_ops/ai/provider.py`: `FallbackChainProvider`, `list_ollama_chat_models`, `resolve_cloud_fallbacks`, `describe_available_providers`, `1.5s` Ollama probe timeout, per-request overrides.
- `backend/tensor_ops/models.py` & `backend/migrations/versions/0004_regulatory_workflow.py`: `RegulatoryWatchSource` and `RegulatoryFinding` models + migration with tenant RLS policies and `RegDelta_app` grants.
- `backend/tensor_ops/services/regulatory_watch.py` & `backend/tensor_ops/jobs/handlers.py`: Step 1 SHA-256 version watch service and `regulatory_watch` job handler.
- `backend/tensor_ops/services/regulatory_compare.py`: `resolve_unclear_matches()` for Step 2 LLM borderline labeling.
- `backend/tensor_ops/api/routers/regulatory.py`: Steps 1–6 endpoints, client profile prompting, `_check_summary_quality()`, and safe-language sanitization.
- `frontend/src/pages/RegulatoryDocumentAnalyzer.tsx` & `frontend/src/pages/regulatory-changes.css`: Regulatory workbench UI, design tokens (`--warning`, `--brand-red-text`), Bangla `1.75×` typography, and local Markdown export for approved actions.
- `backend/tests/test_regulatory_workflow.py` & `.env.example`: Unit + Postgres integration tests and documented environment variables.

#### Technical Details
- Migration `0004` revises `0003` and enables PostgreSQL RLS on `regulatory_watch_sources` and `regulatory_findings` using the exact `app.tenant_ids` policy pattern from `0002`/`0003`.
- `compare_frameworks()` remains 100% deterministic with zero score contamination from the NIST OLIR gold set.
- `GitHubConnector` (`backend/tensor_ops/connectors/github.py`) remains strictly read-only (`validate_connection`, `sync`, `health_check` only); external GitHub issue creation is out of scope.

#### Impact
Steps 1–6 of the RegDelta workflow are wired end-to-end across backend APIs, durable PostgreSQL models/migrations, job handlers, and the frontend workbench, with multi-provider Ollama/OpenRouter/Gemini/Anthropic failover and local Markdown export for approved actions.

#### Verification
- Repo-wide search for `create_github_issue`, `create-github-issue`, and `GITHUB_ISSUES`: **0 references**.
- `pytest --noconftest tests/test_regulatory_workflow.py tests/test_ai_and_review.py -k "..." -q`: **11 passed** (Ollama, Anthropic, `FallbackChainProvider`, per-provider fallbacks, Step 2 model resolution, Step 4–5 AI Summary Checker & quote verification).
- `python -m evals.run_evals`: **Passed** (10/10 heldout cases; `output_validity=1.0`, `citation_validity=1.0`, `injection_detection=1.0`, `adversarial_rejection=1.0`).
- Exact NIST OLIR lexical baseline command: **Passed with zero regression** (`Precision: 0.56`, `Recall: 0.1806`, `TP: 28`, `FP: 22`, `FN: 127`, `Unclear: 14`, `Predicted: 50`).
- `ruff check` on all modified/added Python files: **Passed with 0 errors**.
- `npm run build` in `frontend/`: **Passed** (`tsc --noEmit` + Vite production build, 45 modules transformed).
- Full PostgreSQL-backed `pytest tests -q` was blocked in this environment because local PostgreSQL (`/tmp/.s.PGSQL.5432`) is not running; migration `0004` and the DB integration tests in `tests/test_regulatory_workflow.py` should be executed against a running PostgreSQL instance or CI.

#### Remaining Issues / Next Steps
- Run `alembic upgrade head` (applying migration `0004`) and the full PostgreSQL-backed `pytest tests -q` suite in an environment with PostgreSQL running (or GitHub Actions CI).


### Security Hardening, Persistent Client Profiles, Revision History, Regulatory Evals & Workbench Analytics

- **Date:** 2026-12-06
- **Status:** Implemented and verified locally (unit tests, AI & regulatory safety evals, Ruff lint, zero-prohibited-wording UI scan, and frontend production build passed).

#### Context
Following the Steps 1–6 workflow upgrade, addressed remaining security, durability, evaluation, and UX gaps across the backend and frontend.

#### Changes Made
1. **Security & Ingestion Hardening (`services/regulatory_watch.py`, `api/routers/regulatory.py`):**
   - Added `validate_watch_url()` to block non-HTTP(S) schemes and hosts resolving to loopback, private, link-local, multicast, reserved, or unspecified IP ranges (SSRF protection) on both watch registration and execution.
   - Added `_resolve_watch_folder_target()` enforcing `relative_to(base_dir)` to prevent path traversal outside `RegDelta_REGULATORY_WATCH_DIR`.
   - Wired `get_scanner().scan(data)` into `_extract()` so uploaded regulatory documents are scanned before parsing (rejecting EICAR/infected files with HTTP 422).
2. **Scheduled Autonomous Watch (`jobs/worker.py`):**
   - Added periodic 6-hour `regulatory_watch` job enqueueing in `worker.py` for all active `RegulatoryWatchSource` rows using hourly idempotency keys.
3. **Persistent Tenant Profiles, Revision History, Section Provenance & Full Failover (`models.py`, `0004_regulatory_workflow.py`, `api/routers/regulatory.py`):**
   - Added RLS-protected `tenant_regulatory_profiles` table (`TenantRegulatoryProfile`) and `GET/PUT /v1/regulatory/profile` endpoints.
   - Added `revision_history` (JSONB) on `RegulatoryFinding` recording before/after history on `edit` and `reject` actions.
   - Added heading-aware `_split_policy_sections()` for Markdown/text policies so quotes carry section-level provenance.
   - Added `_generate_with_failover()` so `/v1/regulatory/analyze-impact` and Step 6 `reject -> redraft` automatically fail over through configured cloud providers on HTTP 429/503/504.
4. **Bangla Safe-Language Guardrail & Regulatory Safety Evals (`api/routers/regulatory.py`, `evals/run_evals.py`):**
   - Extended `_BANNED_COMPLIANCE` to detect and sanitize Bangla compliance/certification phrases (`সম্পূর্ণ কমপ্লায়েন্ট`, `আইনত কমপ্লায়েন্ট`, `কমপ্লায়েন্ট`, `সার্টিফাইড`, `অডিট পাস`).
   - Added `_run_regulatory_guardrail_checks()` to `evals/run_evals.py` (`regulatory_guardrails` safety threshold = `1.0`).
5. **Frontend Workbench Analytics, Filters, Watch UI & Safe-Wording Cleanup (`RegulatoryDocumentAnalyzer.tsx`, `RegulatoryAnalyticsCharts.tsx`, `Assurance.tsx`, `regulatory-changes.css`, `api.ts`):**
   - Lazy-loaded Apache ECharts components (`RegulatoryAnalyticsCharts` and `RegulatoryImpactCharts`) via `React.lazy` + `Suspense`.
   - Added Findings filter/search bar (`review_state`, `impact_status`, `SAMPLE only`, text search), collapsible revision history, "Save profile defaults" (`PUT /v1/regulatory/profile`), and inline "+ Add watch source" registration form.
   - Updated `Assurance.tsx` CSV column hint (`Not Compliant` → `Not Met`) and `RegulatoryAnalyticsCharts.tsx` provider-agnostic copy; added accessible focus rings (`0 0 0 3px rgba(227,20,28,0.45)`) in `regulatory-changes.css`.

#### Reasoning
Hardening SSRF/path-traversal and upload scanning closes security boundaries for user-supplied regulatory sources. Persisting tenant profiles and finding revision history reduces repetitive consultant input and preserves full auditability. Lazy-loading ECharts keeps initial bundle size small while delivering interactive run analytics.

#### Files Affected
- `backend/tensor_ops/services/regulatory_watch.py`, `backend/tensor_ops/jobs/worker.py`, `backend/tensor_ops/models.py`, `backend/migrations/versions/0004_regulatory_workflow.py`, `backend/tensor_ops/api/routers/regulatory.py`, `backend/evals/run_evals.py`, `backend/tests/test_regulatory_workflow.py`
- `frontend/src/api.ts`, `frontend/src/pages/RegulatoryDocumentAnalyzer.tsx`, `frontend/src/pages/RegulatoryAnalyticsCharts.tsx`, `frontend/src/pages/Assurance.tsx`, `frontend/src/pages/regulatory-changes.css`

#### Technical Details
- `tenant_regulatory_profiles` is included in `TENANT_TABLES` and protected by PostgreSQL RLS in migration `0004`.
- `RegulatoryAnalyticsCharts` and `RegulatoryImpactCharts` are code-split via `React.lazy`.

#### Impact
Strengthens security, resilience, auditability, and UX across Steps 1–6 without breaking any existing APIs, tests, or guardrails.

#### Verification
- `pytest --noconftest` unit tests: **14 passed** (including SSRF, path traversal, Bangla guardrail, policy section splitting, and `_generate_with_failover`).
- `python -m evals.run_evals`: **Passed** (`regulatory_guardrails=1.0`, `output_validity=1.0`, `citation_validity=1.0`, `adversarial_rejection=1.0`).
- `ruff check` on all 11 modified Python files: **Passed with 0 errors**.
- `npm run build` in `frontend/`: **Passed** (`tsc --noEmit` + Vite production build with lazy ECharts chunks).
- Frontend-wide search for `compliant`/`certified`: **0 matches**.

#### Remaining Issues / Next Steps
- Run `alembic upgrade head` (migration `0004`) and the full PostgreSQL-backed `pytest tests -q` suite when PostgreSQL is running (or in CI).


### Added `change.log` and Frontend Screenshots to `README.md`

- **Date:** 2026-12-06
- **Status:** Complete

#### Context
User requested a root `change.log` citing all changes made and frontend screenshots embedded in `README.md`.

#### Changes Made
- Created `change.log` summarizing all backend, frontend, migration, evaluation, test, and security changes across Steps 1–6 and multi-provider AI routing.
- Captured real frontend screenshots via headless Edge against the local Vite dev server into `docs/screenshots/01-login.png` and `docs/screenshots/02-regulatory-workbench.png` and visually inspected both images.
- Added a `## Frontend Screenshots` section and a link to `change.log` in `README.md`.

#### Files Affected
- `change.log` (created)
- `docs/screenshots/01-login.png` (created)
- `docs/screenshots/02-regulatory-workbench.png` (created)
- `README.md` (updated)

#### Verification
- Visually inspected both captured PNG screenshots (`01-login.png` and `02-regulatory-workbench.png`) to confirm clean layout and rendering.


### Respect AI budgets when re-drafting rejected regulatory findings

- **Date** — 2026-12-06
- **Status** — Implemented and verified locally.

#### Context

On the Ollama workflow branch, rejecting a finding with re-drafting enabled could invoke the model despite an exhausted budget.

#### Changes Made

Run the existing budget check before provider selection. Commit the human rejection, reviewer comment, and history if the model call is skipped. Return the machine-readable reason `budget_exhausted`.

#### Reasoning

The user decision and optional AI work have different outcomes. Apply the existing request estimate to re-drafting while treating budget exhaustion as a successful human decision.

#### Files Affected

- `backend/tensor_ops/api/routers/regulatory.py` gates optional re-drafting and adds the skip reason.
- `backend/tests/test_regulatory_redraft_budget.py` covers the per-job limit, tenant limit, and an allowed re-draft.

#### Technical Details

The budget check uses the finding's tenant and request estimate. A denial happens before provider selection and does not create an AI run. Existing successful re-drafts still record usage and return the finding to draft.

#### Impact

A reviewer can reject findings even when AI spending is blocked. The API exposes why a revised draft is absent.

#### Verification

The two limits previously invoked the scripted provider. All 12 budget and regulatory workflow tests passed with PostgreSQL after the fix, and Ruff and diff checks passed.

#### Remaining Issues / Next Steps

The budget-only branch leaves presentation of the skip reason to the client.

<<<<<<< HEAD
### Visual Foundation & Design Tokens Upgrade

- Date: 2026-12-14
- Status: Complete

#### Context
The frontend previously used a glassmorphism theme (`styles.css` with backdrop blur, radial gradient blobs, and Geist font references) and hard-coded light colours (`#fff`, `#fbfcfd`, `#f6faf9`, `#f8fafc`) in `regulatory-changes.css` that disagreed with `design.md`. Self-hosted fonts (`IBM Plex Sans`, `IBM Plex Mono`, `Noto Sans Bengali`) and missing tokens (`--brand-red-text`, `--font-bn`, `--warning`, `--surface-1`, `--actor-*`) were not defined.

#### Changes Made
- Audited `frontend/src/` and `frontend/scripts/` for `xlsx` usage: confirmed `frontend/src/` has zero imports, while `frontend/scripts/build-nist-regulatory-data.cjs` imports `xlsx` and is invoked by `npm run build` (`package.json`), so `xlsx` was retained in `devDependencies` to keep `npm run build` green.
- Added self-hosted `.woff2` font files in `frontend/public/fonts/` (`IBM Plex Sans` 400/500/600/700, `IBM Plex Mono` 400, `Noto Sans Bengali` 400/500/600) with `font-display: swap` and `<link rel="preload">` for `ibm-plex-sans-400.woff2` in `frontend/index.html`.
- Created `frontend/src/styles/tokens.css` from `design.md` section 9 (dark default, `[data-theme="light"]`, `prefers-color-scheme: light` when unset, `[lang="bn"]` at `1.75` line-height) plus section 2.5 actor tokens (`--actor-ai`, `--actor-code`, `--actor-verifier`, `--actor-human`) and legacy compatibility aliases mapped to `design.md` tokens.
- Rewrote `frontend/src/styles.css` and `frontend/src/pages/regulatory-changes.css` onto `tokens.css`, removing all glassmorphism (backdrop blur, blobs, gradients, inset highlights) and all hard-coded hex values outside `tokens.css`, enforcing `design.md` card (`radius-lg`, 24px padding, 1px border, `shadow-1`), button (`32/40/48px`, `radius-md`), and input (`40px`) specs, `prefers-reduced-motion` support, and responsive breakpoints (`1024px`, `640px`, `390px`).
- Updated all-caps kickers/eyebrows in `frontend/src/pages/RegulatoryDocumentAnalyzer.tsx` to sentence-case labels.

#### Reasoning
Self-hosting the WOFF2 fonts avoids external network dependencies and eliminates missing-font warnings. Mapping legacy class names and CSS variables in `tokens.css` keeps existing Console pages functional without visual regressions while later tasks migrate components. Retaining `xlsx` prevents breaking `scripts/build-nist-regulatory-data.cjs` during `npm run build`.

#### Files Affected
- `frontend/index.html` — preloads `/fonts/ibm-plex-sans-400.woff2` and removes external font requests.
- `frontend/public/fonts/*.woff2` — self-hosted `IBM Plex Sans`, `IBM Plex Mono`, and `Noto Sans Bengali` font files.
- `frontend/src/styles/tokens.css` — `design.md` section 9 + section 2.5 CSS custom properties.
- `frontend/src/styles.css` — flat token-based shell, typography, cards, buttons, inputs, tables, and responsive rules.
- `frontend/src/pages/regulatory-changes.css` — token-based workbench styles with zero hard-coded hex values.
- `frontend/src/pages/RegulatoryDocumentAnalyzer.tsx` — sentence-case kicker and eyebrow labels.

#### Technical Details
- Added `lucide-react` to `frontend/package.json` and `frontend/package-lock.json` for upcoming icon standardization.
- Verified with `Select-String` that zero hex literals (`#[0-9a-fA-F]{3,8}`) exist in any `.css` file outside `frontend/src/styles/tokens.css`.

#### Impact
All existing pages (Login, Dashboard, Regulatory changes, and legacy Console routes) now render on the `design.md` dark/light token system with self-hosted `IBM Plex Sans`, `IBM Plex Mono`, and `Noto Sans Bengali` (`line-height: 1.75` on `lang="bn"`).

#### Verification
- `npm run build` in `frontend/`: passed (`tsc --noEmit` + Vite production build, 634 modules transformed).
- Headless Chrome verification across `http://127.0.0.1:5173/#/regulatory`, `#/`, and `#/login` in both dark and light themes at 1440×900:
  - `document.fonts` confirmed all 8 font faces loaded (`IBM Plex Sans` 400/500/600/700, `IBM Plex Mono` 400, `Noto Sans Bengali` 400/500/600) with zero font console warnings.
  - Bangla sample `<p lang="bn">` computed `fontFamily: "Noto Sans Bengali", "Hind Siliguri", sans-serif` and `lineHeight: 28px` at `16px` (`1.75×`).
  - Captured and visually inspected dark and light screenshots for all three routes.

#### Remaining Issues / Next Steps
- Note: `frontend/public/regdelta-logo.png` has an opaque black background, so on the light-theme Login page it renders as a dark rectangle; address in the Login/Shell task by placing it on a `#0A0A0D` surface or using a transparent asset per `design.md` §6.
- Decide whether `scripts/build-nist-regulatory-data.cjs` should be decoupled from `npm run build` if `xlsx` is to be removed from `devDependencies`.

### Design System Component Library (`src/components/`) & Dev-Only `#/design` Showcase

- Date: 2026-12-14
- Status: Complete

#### Context
To standardize the RegDelta web console on `design.md` section 4 without external icon dependencies, we needed a typed, accessible component library in `frontend/src/components/`, backwards-compatible re-exports in `frontend/src/ui.tsx`, and a dev-only showcase route (`#/design`) excluded from production builds.

#### Changes Made
- Removed `lucide-react` from `frontend/package.json` and `frontend/package-lock.json`; created `frontend/src/components/icons.tsx` with inline Lucide-style outline SVG icons.
- Created `frontend/src/components/` modules and `components.css` (zero hex values, strictly `tokens.css`):
  - `Button.tsx`: `Button` (`primary`, `secondary`, `ghost`, `danger`; `sm`/`md`/`lg` 32/40/48px; loading spinner) and `IconButton` (40×40px touch target, required `aria-label`).
  - `Form.tsx`: `Field` (label, help, error with icon), `Input`, `Select`, `Textarea`, `Checkbox`, `Switch` (`role="switch"`, `aria-checked`, `aria-label`).
  - `FileDrop.tsx`: click, drag-and-drop, keyboard Enter/Space, file type/size validation, progress bar.
  - `Card.tsx`: `Card`, `StatTile` (128px KPI tile), `PageHeader`.
  - `Chips.tsx`: `StatusChip` (four safe statuses with icon + label), `ChangeTypeChip` (seven types), `ActorTag` (`ai`, `code`, `verifier`, `human`), `Badge` (`DRAFT`, `SAMPLE`, `MOCK`).
  - `Tabs.tsx`: `Tabs` with `role="tablist"`/`role="tab"`, `aria-selected`, and Left/Right/Home/End arrow-key navigation.
  - `DataTable.tsx`: generic `DataTable<T>` with sortable columns (`aria-sort`), sticky header, keyboard row activation, and loading/empty/error slots.
  - `FilterBar.tsx`: `FilterBar` and `Pagination`.
  - `Overlay.tsx`: `Dialog` and `Drawer` (focus trap, Escape close, focus restoration to trigger) and `Toast`.
  - `States.tsx`: `Skeleton`, `EmptyState`, `ErrorState` (with Retry), `Banner` (`info`, `warning`, `unsupported`).
  - `Evidence.tsx`: `QuoteBlock` (location + verifier outcome with icon + text), `WordDiff` (`equal`/`insert`/`delete`/`replace`), `CodeText` (mono + copy button), `ChartCard` (title, summary, "View as table" toggle, sample-size note).
- Updated `frontend/src/ui.tsx` so `Stat` and `Tabs` wrap `StatTile` and `Tabs` from `src/components/`, keeping existing pages compatible.
- Created `frontend/src/pages/DesignSystemShowcase.tsx` and mounted `#/design` in `frontend/src/main.tsx` strictly behind `import.meta.env.DEV` lazy loading.

#### Reasoning
Inline SVG icons remove external icon-library bundle weight and guarantee consistent 2px outline strokes. Gating `#/design` with `import.meta.env.DEV` allows Vite dead-code elimination to strip the showcase from `frontend/dist/`.

#### Files Affected
- `frontend/package.json`, `frontend/package-lock.json` — removed `lucide-react`.
- `frontend/src/components/*` — created component library, inline SVG icons, and token-only `components.css`.
- `frontend/src/ui.tsx` — wrapped `Stat` and `Tabs` with new components.
- `frontend/src/pages/DesignSystemShowcase.tsx` — dev-only component showcase.
- `frontend/src/main.tsx` — added dev-only `#/design` route.

#### Technical Details
- TypeScript `strict` mode (`noUnusedLocals`, `noUnusedParameters`) with zero new `any` types.
- `components.css` contains 0 hex literals (`Select-String` verified).

#### Impact
Provides reusable, accessible, keyboard-operable primitives for upgrading the navigation shell, Login, and the Regulatory Change Intelligence Workbench in subsequent tasks.

#### Verification
- `npm run build` in `frontend/`: passed (`tsc --noEmit` + Vite production build, 648 modules).
- Verified `DesignSystemShowcase` is absent from `frontend/dist/` (`PROD_BUNDLE_HITS: 0`).
- Headless Chrome check on `http://127.0.0.1:5173/#/design`:
  - 46 focusable elements, 0 unlabelled inputs, 0 positive `tabIndex`, 0 runtime errors.
  - Dialog focus trap (`DIALOG_FOCUS_TRAP: true`) and Escape focus return (`RETURNED: true`) verified.
  - Bangla sample (`lang="bn"`) rendered in `"Noto Sans Bengali", "Hind Siliguri", sans-serif` at `16px` / `28px` (`1.75×`).
  - Dark and light theme screenshots inspected (`design-dark.png`, `design-light.png`).

#### Remaining Issues / Next Steps
- Migrate `RegulatoryDocumentAnalyzer.tsx`, `main.tsx` navigation, and `Login.tsx` onto `src/components/` in the next tasks.

### Frontend Shell Audit & Build Repair

- Date: 2026-12-14
- Status: Complete (audit + build fix; Shell task otherwise already implemented)

#### Context
An end-to-end audit of the production-quality frontend upgrade (visual foundation, component library, and `src/app/` navigation shell) found that the in-progress Shell work did not compile: `frontend/src/main.tsx` imported `Skeleton` from `src/ui.tsx`, but `ui.tsx` never re-exported it. `npm run build` therefore failed at `tsc --noEmit`, blocking every downstream task.

The audit also re-checked the brief's "verified facts" against the repository. One fact was wrong: `xlsx` is not unused. `frontend/scripts/build-nist-regulatory-data.cjs` calls `require("xlsx")`, and `npm run build` runs that script before `tsc`/Vite, so removing the dependency would break the build.

#### Changes Made
- Re-exported `Skeleton` from `frontend/src/components/` through `frontend/src/ui.tsx` so the new `main.tsx` and legacy pages share one import path.
- No navigation or page behaviour was changed.

#### Reasoning
`main.tsx` is the new shell entry point and already depends on `ui.tsx` for `MeCtx`, `ToastHost`, and `useRoute`. Adding a re-export is the smallest change that preserves backwards compatibility for legacy pages (which import many helpers from `ui.tsx`) without duplicating the `States.tsx` implementation.

#### Files Affected
- `frontend/src/ui.tsx` — added `export { Skeleton } from "./components";` with a comment explaining the legacy re-export.

#### Technical Details
- `Skeleton` remains implemented once in `frontend/src/components/States.tsx`; `ui.tsx` is a compatibility surface only.
- `frontend/package.json` is unchanged: `xlsx` must stay until the NIST data build script is decoupled from `npm run build`.

#### Impact
Restores a green production build for the new `Shell`/`routes` work. No runtime behaviour or endpoint usage changed.

#### Verification
- `npm run build` in `frontend/`: passed (NIST data script + `tsc --noEmit` + Vite production build, 652 modules).
- Production bundle check (`Select-String` over `frontend/dist/assets/*.js`):
  - `DesignSystemShowcase` / `#/design` strings absent (`0` hits).
  - `local-regdelta-reviewer` / `Local development session` absent (`0` hits).
  - `xlsx` / `sheetjs` absent (`0` hits).
- Spot-checks: no hex literals in `frontend/src/**/*.css` outside `styles/tokens.css`; no `compliant`/`certified` in `frontend/src/**/*.{ts,tsx}`; `prefers-reduced-motion` handled in `styles.css`.
- Not verified: live browser screenshots at 1440/1024/640/390 px and screen-reader passes were not re-run in this task.

#### Remaining Issues / Next Steps
- `xlsx` removal is blocked by `scripts/build-nist-regulatory-data.cjs`; either keep the devDependency or replace the script's parser before removing it.
- `frontend/src/pages/RegulatoryImpactCharts.tsx` and `RegulatoryAnalyticsCharts.tsx` still contain hard-coded chart fallback colours (e.g. `#259779`, `#243244`); the series colour `#259779` should be derived from a token.
- `frontend/src/styles/tokens.css` defines `--on-brand`, `--actor-*`, `--shadow-0`, and light-theme shadow overrides that are not all present in `design.md` section 9; per rule 9 these should be added to `design.md` in a future doc task.
- `design.md` has an uncommitted whitespace-only change in the working tree (trailing space after "Typography"); unrelated to this fix.

### Production Navigation Shell (`src/app/Shell.tsx`, `src/app/routes.tsx`) & Regulatory Workspace Context

- Date: 2026-12-14
- Status: Complete

#### Context
The console still used the legacy `main.tsx` shell with a flat sidebar. The upgrade brief required a staff/client/auditor-aware navigation shell, a session-scoped client workspace selector in the top bar, visible AI provider and model with a MOCK badge, a production login guard that returns the user to the requested page, a permission-named denial screen, and the standard accessibility scaffolding (skip link, breadcrumbs, error boundary, 404).

#### Changes Made
- Added `frontend/src/app/Shell.tsx`:
  - Staff sidebar: Overview, Regulatory changes, Review, Action plan, Evaluation, Settings and members.
  - Legacy Console modules (Delivery dashboard, Review queue, Engagements, Readiness snapshots, Control library) moved under a collapsed `Console modules` group tagged `Legacy`; still reachable, never deleted.
  - Client users see Overview, Action plan and My compliance program; auditor-only users get the same pages labelled read-only.
  - Top bar: client workspace selector, active provider and model from `GET /v1/regulatory/ai-providers`, `MOCK` badge when the provider is `mock`, theme toggle and sign out.
  - Accessibility: skip link to `#main-content`, breadcrumb navigation with `aria-current`, labelled sidebar, `aria-expanded` mobile menu button, permanent development banner when no API token is present.
- Added `frontend/src/app/RegulatoryWorkspaceContext.tsx`:
  - Filters memberships to those carrying the `ai.run` permission.
  - Persists the selected tenant in `sessionStorage` under `RegDelta_workspace_id`, validated against current memberships.
  - Loads the provider catalog once per session and exposes loading, error and refresh state.
- Added `frontend/src/app/routes.tsx`:
  - Route guards for `regulatory` (`is_staff` + `ai.run`), `review` (`ai.review` or `ai.run`), legacy staff routes, and dev-only `#/design`.
  - `PermissionDenied` names the missing permission instead of rendering a blank page.
  - `NotFound` page for unknown hash routes.
  - Regulatory Review, Action plan, Evaluation and Settings render explicit placeholders describing what the backend does and does not support.
- Rewrote `frontend/src/main.tsx` composition:
  - Production guard stores the requested hash in `sessionStorage` (`RegDelta_return_to`) before redirecting to `#/login`, and restores it after sign-in.
  - Development local reviewer session is retained, clearly labelled, and stripped from production builds.
  - Wrapped routes in `ErrorBoundary` keyed by the route so Retry resets on navigation.
  - Composed `MeCtx` and `RegulatoryWorkspaceProvider` around `Shell` and `Routes`.
- Added shell, top-bar, breadcrumb, skip-link, legacy-group and mobile navigation styles to `frontend/src/styles.css`.
- Re-exported `Skeleton` from `frontend/src/ui.tsx` for the new entry point while keeping legacy import paths working.

#### Reasoning
Tenant isolation belongs in one context rather than being re-derived per page, so the workspace choice cannot drift between screens. Role-based navigation is computed from `Me.memberships` and `is_staff` only, avoiding any hard-coded tenant or permission assumptions. The workspace selector is restricted to `ai.run` memberships because the regulatory endpoints require that permission. Legacy Console pages remain mounted but are demoted in navigation, satisfying the "hide, do not delete" rule without losing the working demo.

#### Files Affected
- `frontend/src/app/Shell.tsx` - new shell, navigation and top bar.
- `frontend/src/app/RegulatoryWorkspaceContext.tsx` - new workspace and provider context.
- `frontend/src/app/routes.tsx` - new guarded route table and 404/permission screens.
- `frontend/src/app/ErrorBoundary.tsx` - new error boundary with Retry.
- `frontend/src/main.tsx` - shell composition, production guard, dev reviewer.
- `frontend/src/styles.css` - shell layout and responsive navigation styles.
- `frontend/src/ui.tsx` - `Skeleton` compatibility re-export.

#### Technical Details
- Workspace storage key: `RegDelta_workspace_id` (session only). Return path key: `RegDelta_return_to` (session only).
- Provider catalog endpoint: `GET /v1/regulatory/ai-providers`; the UI never invents a provider or model and shows `Not connected` when the request fails or no token is present.
- `hasPerm()` prefers the active workspace permissions, then falls back to any membership in development; production behaviour is deny-by-default with a 404-style denial page.
- The development bypass is guarded by `import.meta.env.DEV`, so Vite removes it from production output.

#### Impact
Navigation now differs correctly for staff, client and auditor sessions, and the selected client workspace persists across pages and reloads within the session. The regulatory flow no longer depends on the legacy Console. Existing legacy routes remain reachable for the working demo.

#### Verification
- `npm run build` in `frontend/`: passed after the `Skeleton` fix (NIST data script + `tsc --noEmit` + Vite production build, 652 modules).
- Production bundle grep: `local-regdelta-reviewer`, `Local development session`, `DesignSystemShowcase` and `#/design` all absent.
- Source checks: no `compliant`/`certified` in `frontend/src`; provider display reads only the backend catalog.
- Not verified in this task: browser screenshots at 1440/1024/640/390 px and screen-reader passes.

#### Remaining Issues / Next Steps
- `#/review`, `#/actions`, `#/evaluation` and `#/settings` are permission-gated placeholders; only `#/regulatory` mounts the live workbench.
- `frontend/src/pages/RegulatoryImpactCharts.tsx` and `RegulatoryAnalyticsCharts.tsx` still had hard-coded chart fallbacks when this entry was written; a follow-up frontend task replaces them with design tokens.
- `xlsx` stays in `devDependencies` because the NIST data build script requires it.

### Chart Colours Sourced from Design Tokens

- Date: 2026-12-14
- Status: Complete

#### Context
The audit found hard-coded colours left in the two ECharts helpers: `RegulatoryImpactCharts.tsx` used hex fallbacks (`#243244`, `#708090`, `#dce2e8`, `#2563eb`) plus a hard-coded `#259779` series colour, and `RegulatoryAnalyticsCharts.tsx` duplicated a local palette hook with its own hex fallbacks and a hard-coded tooltip background. This broke the "no hex outside `tokens.css`" rule and could desynchronise charts from theme changes.

#### Changes Made
- Added `frontend/src/chartTokens.ts` with `useChartPalette()`, which reads `--font-sans`, `--text`, `--text-muted`, `--border`, `--surface-2`, `--brand-red`, `--info`, `--status-found` and `--actor-code` from the document root.
- The hook re-reads tokens when `data-theme` changes or when the OS light/dark preference changes, so charts follow the theme without a reload.
- `RegulatoryImpactCharts.tsx`: removed all hex fallbacks and the `#259779` series colour; status breakdown uses `--brand-red`, crosswalk change types use `--actor-code`, labels use `--text`.
- `RegulatoryAnalyticsCharts.tsx`: deleted the local `usePalette` implementation, switched to the shared hook, replaced `--ink`/`--accent`/`--ok` aliases with canonical tokens, used `--surface-2` for tooltip background, and used `--font-sans` instead of a hard-coded `Inter` stack.
- No numeric, layout, animation or data behaviour changed.

#### Reasoning
The status breakdown is an emphasis series, so `--brand-red` (the accent, at most one per view) is appropriate. Crosswalk change types are a deterministic code classification, so `--actor-code` keeps the "who did the work" meaning intact without reusing a status colour. Owner suggestions use `--status-found` because the chart shows drafted actions, and token counts use `--info`; neither borrows a status meaning. Keeping all reads in one hook avoids two divergent palettes drifting apart again.

#### Files Affected
- `frontend/src/chartTokens.ts` - new token-reading hook.
- `frontend/src/pages/RegulatoryImpactCharts.tsx` - token palette, no hex.
- `frontend/src/pages/RegulatoryAnalyticsCharts.tsx` - shared hook, no hex, token font and tooltip surface.

#### Technical Details
- No colour fallbacks are supplied by design. If a token were missing, the series would render with the ECharts default rather than inventing a colour.
- The `MutationObserver` only watches `data-theme`; the `matchMedia` listener covers `prefers-color-scheme` when no explicit theme is set.
- `useMemo(readChartPalette, [version])` rebuilds the palette after either event, so both chart files redraw on theme change.

#### Impact
Charts now stay on design.md colours in both themes, and a future token change updates every series automatically. No backend or data contract changed.

#### Verification
- `npx tsc --noEmit` in `frontend/`: passed.
- `npm run build` in `frontend/`: passed.
- `Select-String` over `frontend/src/**/*.{ts,tsx}`: no hex literals remain.
- Not verified: visual comparison of chart colours in a live browser.

#### Remaining Issues / Next Steps
- `RegulatoryImpactCharts.tsx` still renders a hard-coded `IMPACT DASHBOARD` kicker and the section heading uses an all-caps string; the page-upgrade task should move it onto the shared page header components.

### Document Missing Design Tokens in `design.md`

- Date: 2026-12-14
- Status: Complete

#### Context
`frontend/src/styles/tokens.css` had begun using tokens that `design.md` never defined: `--on-brand`, the four `--actor-*` tokens, `--shadow-0`, and softer light-theme shadow overrides. Rule 9 requires the token to be added to `design.md` first. The component and shell tasks had already shipped against these values, so the documentation had to catch up without changing the rendered design.

#### Changes Made
- Section 2.1 brand table: added the `--on-brand` row and its usage rule (text/icons on primary actions only).
- Section 2.3 light theme: added the light-theme `--shadow-1`, `--shadow-2` and `--shadow-3` values already implemented in `tokens.css`.
- Section 2.5 actors: added a `Token` column with `--actor-ai`, `--actor-code`, `--actor-verifier` and `--actor-human`, plus a note that actor colours keep one meaning each and are not reused as status colours.
- Section 3 elevation: noted the light-theme shadow overrides and that chart series read colours from tokens.
- Section 9 token block: added `--on-brand`, `--shadow-0`, the four actor tokens and the three light-theme shadow overrides.
- Section 10 checklist: added "Charts read colours and fonts from CSS tokens; no hex value lives outside `tokens.css`".
- Removed the stray trailing space on the section 1 heading that was already in the working tree.

#### Reasoning
`design.md` is the source of truth; leaving implemented tokens undocumented makes the next screen or chart likely to invent a value. Recording the light-theme shadows matters because the same token name resolves to a different value per theme, which is easy to miss when reviewing a dark screenshot only. No values were changed, so no visual regression was introduced.

#### Files Affected
- `design.md` - sections 2.1, 2.3, 2.5, 3, 9 and 10.
- `product_update.md` - this entry.

#### Technical Details
- `tokens.css` also keeps legacy compatibility aliases (`--bg-2`, `--line`, `--soft`, `--ink`, `--muted`, `--accent`, `--ok`, `--warn`, `--surface-solid`, `--radius`, `--mono`, `--shadow`). They are implementation shims for unmigrated pages and are intentionally not part of the public token set in section 9.

#### Impact
Documentation now matches the shipped token set, and future charts and pages can rely on `--on-brand`, actor and elevation tokens without adding new values. No runtime behaviour changed.

#### Verification
- Compared every custom property in `frontend/src/styles/tokens.css` against `design.md` sections 2 and 9; the only undocumented names left are the intentional legacy aliases listed above.
- `npm run build` in `frontend/`: passed.

#### Remaining Issues / Next Steps
- Remove the legacy alias block from `tokens.css` once the remaining legacy pages are migrated off the old class names.

### Regulatory Workbench Split into Feature Modules

- Date: 2026-12-14
- Status: Complete

#### Context
`frontend/src/pages/RegulatoryDocumentAnalyzer.tsx` was a 1,035-line component that mixed every inline API type, raw `fetch` payload construction, fourteen pieces of screen state, and all visual blocks. The frontend brief required the regulatory flow to move into `src/features/regulatory/` with a context and reducer that keep comparison, analysis, impact summary, findings, policy, profile, and provider choice alive while moving between tabs. It also required four behaviour fixes and unit tests for pure helpers.

#### Changes Made
- Created `frontend/src/features/regulatory/types.ts` with every API and view type that used to be inline. No `any` was added.
- Created `frontend/src/features/regulatory/api.ts` with typed wrappers for every endpoint used by the flow and one place for each `FormData` body (`buildCompareForm`, `buildAnalyzeForm`, `buildImpactForm`).
- Created `frontend/src/features/regulatory/helpers.ts` for safe status labels, approved counts, finding filtering, Markdown export, CSV export, comparison-context trimming, and decision outcome text.
- Created `frontend/src/features/regulatory/state/RegulatoryProvider.tsx` with a typed reducer holding `comparison`, `analysis`, `impactSummary`, `findings`, `selectedPolicyId`, `profile`, `provider`, `resolveUnclear`, busy/error flags, and the selected tenant.
- Mounted `RegulatoryProvider` above `Shell` in `frontend/src/main.tsx` so results survive navigation between routes and tabs; `frontend/src/pages/RegulatoryChanges.tsx` is now a thin route wrapper that renders `<Workbench />`.
- Added hooks: `useProviders`, `useWatchSources`, `usePolicies`, `useProfile`, `useFindings`, `useDecision`, plus `useRegulatoryActions` for compare, analyze, and impact calls.
- Added one component file per visual block: `WorkbenchHeader`, `WatchSourceBar`, `UploadPanel`, `ProfileSettings`, `ComparisonPanel`, `PipelineSteps`, `AnalysisResult`, `ImpactSection`, `FindingsToolbar`, `ImpactSummaryCards`, `FindingCard`, and the `Workbench` container.
- Deleted `frontend/src/pages/RegulatoryDocumentAnalyzer.tsx`; no other module imported it.
- Added `vitest` 3.2.7 as a devDependency and `"test": "vitest run"` to `frontend/package.json`.
- Added `frontend/src/features/regulatory/helpers.test.ts` with 13 unit tests for status mapping, finding filters, CSV and Markdown builders, approved counts, CSV escaping, and decision outcome text.

#### Behaviour Fixes
- Comparison no longer starts on file selection. `chooseFile` only resets prior results; `Compare uploaded document` calls `/v1/regulatory/compare-framework-upload`.
- Watch sources render one row per source with its own `Check now` button. The empty state keeps a single default check that sends `source_id: null`.
- Every finding card has a reviewer comment field. Approve and edit send it as optional; reject requires non-empty text before the confirm button enables, and the hook repeats the guard.
- A `409` from the decision endpoint is shown as `Someone else changed this finding. Reload to see the latest.` with a `Reload findings` action.
- Decision responses now show `redrafted` and `redraft_skip_reason`. `budget_exhausted` renders `Rejected. Re-draft skipped because the AI budget is exhausted.` and other skips render `Rejected. The draft was not re-generated.`

#### Reasoning
A single reducer removes the possibility of the comparison, analysis, and findings panels disagreeing about the active workspace or provider, and it keeps results mounted while the user opens other tabs. Moving payload construction into `api.ts` makes the network contract reviewable in one file. The pure helpers are deliberately free of React so they can be tested without a DOM. The old file was deleted instead of left behind because leaving a second copy would keep the inline types and auto-compare effect alive, violating both the split and the 250-line rule.

#### Files Affected
- `frontend/src/features/regulatory/types.ts` - all shared types.
- `frontend/src/features/regulatory/api.ts` - typed endpoint wrappers and `FormData` builders.
- `frontend/src/features/regulatory/helpers.ts` - pure filters, labels, and export builders.
- `frontend/src/features/regulatory/state/RegulatoryProvider.tsx` - context and reducer.
- `frontend/src/features/regulatory/hooks/*.ts` - provider, watch source, policy, profile, finding, decision, and action hooks.
- `frontend/src/features/regulatory/components/*.tsx` - one file per visual block plus the workbench container.
- `frontend/src/features/regulatory/helpers.test.ts` - Vitest coverage.
- `frontend/src/pages/RegulatoryChanges.tsx` - thin route wrapper.
- `frontend/src/pages/RegulatoryDocumentAnalyzer.tsx` - removed.
- `frontend/src/main.tsx` - app-level `RegulatoryProvider`.
- `frontend/package.json` and `frontend/package-lock.json` - Vitest dependency and test script.

#### Technical Details
- Compare payload is unchanged: `tenant_id`, `file`, `resolve_unclear`, optional `provider_override`, optional `model_override`.
- Analyze payload is unchanged: `tenant_id`, `source_label=user_original`, `file`, the four profile fields, optional provider overrides, and optional `comparison_context` built from the trimmed change list.
- Impact payload is unchanged: `tenant_id`, the four profile fields, optional provider overrides, then exactly one of `use_sample_policy` + `policy_label`, `policy_text` + `policy_label`, or `policy_id`.
- Watch check payload is unchanged apart from the chosen `source_id`; `async_job` remains `false`.
- Decision payload is unchanged apart from the real comment: `decision`, `expected_version`, `comment`, and for edits `edited_policy_update` and `edited_remediation_task`. The backend keys read from `decide_regulatory_finding` are `finding`, `redrafted`, and `redraft_skip_reason`.
- `filterFindings` keeps the original semantics: `review=approved` includes `edited`, specific review values must match exactly, `sampleOnly` consults `is_sample`, and search covers old/new ids, row id, rationale, remediation task, and policy label.
- Every new file is at or below 250 lines; `RegulatoryProvider.tsx` is the largest at 190 lines.

#### Impact
The same endpoints, payload field names, classes, and screen order are used. Comparison now happens only after an explicit `Compare` press, watch checks are per source, decisions carry real comments, and redraft outcomes are visible. Results remain in memory when the user leaves `#/regulatory` and returns in the same session. The workbench now depends on `RegulatoryProvider` being present; `main.tsx` provides it.

#### Verification
- `npx tsc --noEmit` in `frontend/`: passed.
- `npm test` in `frontend/`: passed, 13 tests.
- `npm run build` in `frontend/`: passed, 674 modules.
- `git show HEAD:frontend/src/pages/RegulatoryDocumentAnalyzer.tsx` payload lines were compared field by field with `frontend/src/features/regulatory/api.ts`; the fields and order match.
- `Select-String` over `frontend/src/features/regulatory/**/*.{ts,tsx}`: no `any` tokens.
- Not verified: a live browser pass with a real backend, including a real 409 race and a real `budget_exhausted` response.

#### Remaining Issues / Next Steps
- Pre-existing issue left alone: the Shell's global workspace selector and the workbench's local workspace selector are independent. Changing the top bar does not retarget the workbench until its own selector changes.
- Pre-existing issue left alone: `#/review`, `#/actions`, `#/evaluation`, and `#/settings` are still placeholders, so the persisted workbench state is only visible on `#/regulatory`.
- Pre-existing issue left alone: if the shared provider catalog fails to load, the workbench shows only `Auto` and an empty model input; there is no retry button inside the workbench.
- The CSV builder is tested but not exposed as a button; the existing action export remains Markdown-only, as before.
- `xlsx` remains in `devDependencies` because `scripts/build-nist-regulatory-data.cjs` requires it.

### Regulatory Workspace Tabs and Full Compare Tab

- Date: 2026-12-14
- Status: Complete

#### Context
The regulatory flow was still a single scrolling workbench after the feature split. The product brief asked for a staff landing page with a slim seven-step tracker and six tabs (Overview, Sources, Compare, Client policy, Impact, Summary), reusing the existing endpoints. The Compare tab needed a complete result workflow: upload options, provenance, measured scoring, change-type filters, a paginated table, a row drawer, and guarded CSV export. All figures had to come from real API responses; no invented hours-saved, compliance, or scoring numbers.

#### Changes Made
- Rebuilt `Workbench.tsx` around `PageHeader`, `Tabs`, and `SevenStepTracker`. The tracker renders the seven product steps (Detect & ingest, Compare, Map, Draft, Verify, Approve, Act) with their fixed actors; Step 2 also shows the AI actor used only for `unclear` pairs.
- Added the six tabs: Overview (default staff landing), Sources, Compare, Client policy, Impact, Summary. Results still live in `RegulatoryProvider`, so switching tabs does not discard them.
- Overview: six tiles from real data (findings total, awaiting review, approved or edited, rejected, quote verify rate from the last impact run, unclear changes from the last comparison), a "Last AI run · this session" card, and three lazy ECharts (`OverviewCharts.tsx`) wrapped in `ChartCard`. Every chart has a text summary and table toggle; missing data renders `EmptyState` with the next action. No hours-saved tile was added because no real source figure exists.
- Extended provider state with `lastRun` (provider, model, input/output tokens, cost, latency, kind, timestamp). `useRegulatoryActions` records it from the real `run` block of `analyze-upload` and `analyze-impact`; the session is reset when the workspace changes.
- Sources: table with name, framework, type, URI, version label, last checked, last change detected, copyable SHA-256, status chip, and per-row "Check now" plus "Run in background". Added the 6-hour automatic-check explanation, the add-source dialog with backend-mirrored validation (name 2-200, type, URI, private/local URL rejection), and a result banner for new version/no change/queued/error.
- Compare tab: rebuilt around `POST /v1/regulatory/compare-framework-upload` with `FileDrop` (text PDF/TXT/MD, 12 MB), explicit Compare button, and an options panel for "Let the AI label unclear pairs" plus provider/model pickers. Unavailable providers are disabled with a derived reason ("API key is not configured" or "no local Ollama models detected") because the providers endpoint exposes only `available`, not a reason field. Models come from the selected provider's real `models` list.
- Compare result provenance: input file name, pages, parsed sections, document type, copyable SHA-256, baseline NIST CSF 1.1 source with version, public URL, and copyable SHA-256, a plain-language algorithm note, and the `model_review` outcome (provider/model/remaining unclear, or an unavailable-provider warning).
- Compare measured block: precision, recall, true positive, false positive, false negative, gold relationships, and unclear count. Precision and recall both state the sample size ("Scored against N NIST OLIR relationships"). Low recall is shown in a warning note with the unmatched count and guidance to treat the list as a candidate set.
- Compare changes: count chips for Added, Removed, Changed, Reworded, Renumbered, Split, Merged, and Unclear, each filtering the table. Search, type, classification-source, and unclear-only filters; 50-row pagination; table columns for old/new IDs, type (Reworded says "No action"), similarity number plus bar, `ActorTag` for code/AI, reason, and unclear flag. Row click opens a `Drawer` with old/new text side by side, `WordDiff`, reason, similarity, unclear state, and previous/next navigation across the filtered list. Non-ASCII text uses `dir="auto"`.
- Added `compareHelpers.ts` for type labels/order, filtering, stable row keys, formula guard, and CSV building. CSV export prefixes a single quote before cells beginning with `=`, `+`, `-`, or `@`, escapes commas/quotes/newlines, prepends a UTF-8 BOM, and exports the filtered rows.
- Split shared watch types into `watchTypes.ts` and the add-source form into `AddWatchSourceDialog.tsx` so the larger tab files stay below 250 lines. Removed the now-unused `ComparisonPanel`, `UploadPanel`, `PipelineSteps`, `WatchSourceBar`, `ImpactSection`, and `WorkbenchHeader`.

#### Reasoning
The tab layout keeps the product's seven-step mental model visible while letting staff go directly to the work they need. Reusing the existing provider/reducer and exact request payloads avoids a second source of truth. The Overview deliberately uses only endpoint-backed counts; chart summaries and table toggles keep the visuals accessible without inventing metrics. For Compare, the table is paginated at 50 so a 106-section result does not mount 106 rows at once, and the drawer is rendered only for the selected change. The provider-unavailable reason is derived from `local` + `available` because the backend does not return a reason string; this is honest context, not a fabricated capability.

#### Files Affected
- `frontend/src/features/regulatory/components/Workbench.tsx` - page header, workspace selector, tracker, tabs, tab wiring.
- `frontend/src/features/regulatory/components/SevenStepTracker.tsx` - seven-step rail and actor tags.
- `frontend/src/features/regulatory/components/OverviewTab.tsx` and `OverviewCharts.tsx` - tiles, last-run card, lazy charts, empty states.
- `frontend/src/features/regulatory/components/SourcesTab.tsx`, `AddWatchSourceDialog.tsx` - source registry, add-source validation, sync/background checks.
- `frontend/src/features/regulatory/components/CompareTab.tsx`, `CompareOptions.tsx`, `ComparisonHeader.tsx`, `ComparisonMetrics.tsx`, `ComparisonResults.tsx`, `ComparisonChangesTable.tsx`, `ChangeDetailDrawer.tsx` - full Compare workflow.
- `frontend/src/features/regulatory/components/ClientPolicyTab.tsx`, `ImpactTab.tsx`, `SummaryTab.tsx` - tab containers reusing profile, policy, impact, and analysis components.
- `frontend/src/features/regulatory/compareHelpers.ts` and `compareHelpers.test.ts` - comparison filtering, CSV guard/export, and tests.
- `frontend/src/features/regulatory/watchTypes.ts`, `types.ts` - watch type extraction and re-export; impact run metadata and `LastRun` types.
- `frontend/src/features/regulatory/hooks/useWatchSources.ts` - background checks, structured check notices, add-source errors.
- `frontend/src/features/regulatory/state/RegulatoryProvider.tsx` and `hooks/useRegulatoryActions.ts` - `lastRun` state and capture.
- `frontend/src/features/regulatory/api.ts` - `async_job` support, bundled source type, full run typing.
- `frontend/src/pages/regulatory-changes.css` - tracker, overview, source, compare options, chips, similarity bar, and drawer styles.
- `frontend/src/features/regulatory/components/ComparisonPanel.tsx` - removed (replaced by the new Compare result components).

#### Technical Details
- Compare request remains `tenant_id`, `file`, `resolve_unclear`, optional `provider_override` (omitted for `auto`), and optional `model_override`. No endpoint or field name changed.
- `ImpactResponse.run` is now fully typed (`input_tokens`, `output_tokens`, `cost_usd`, `latency_ms`); `ImpactSummary.verify_rate` is nullable and renders "not reported" when absent.
- Watch check still posts `{ tenant_id, source_id, async_job }`; background checks render the returned `job_id`, and sync checks render `new_version_detected`, version label, check time, and SHA prefix.
- The Compare table's pagination is client-side over the in-memory comparison response. CSV exports the filtered set, not only the current page.
- `lastRun` is intentionally session-only. It is not persisted to the backend and resets on tenant change or reload.
- Unchanged rows can appear in the table and type filter (the backend can emit `unchanged`), but the eight requested count chips exclude that extra type.

#### Impact
Staff now land on an Overview that reflects only real findings and current-session runs, can manage sources with sync or queued checks, configure the client context, run impact mapping and review findings, and inspect a full framework comparison without leaving the page. The Compare tab handles large results with pagination and a focused drawer, and its CSV export is safe against spreadsheet formula injection while preserving Bangla text through UTF-8 BOM output. Existing endpoints and payloads remain unchanged.

#### Verification
- `npx tsc --noEmit` in `frontend/`: passed.
- `npm test` in `frontend/`: passed, 19 tests (13 existing + 6 comparison helper tests).
- `npm run build` in `frontend/`: passed, 683 modules.
- `Select-String` over the feature source found no new `any`.
- Largest feature file after the split is 233 lines (`types.ts`); all component files are below 250 lines.
- Not verified: a live browser run against the backend with a real 106-section PDF, real provider outage, and a real 106-row CSV download. The page compiles and the helper behaviour is unit-tested, but visual spacing and focus flow in the drawer still need a manual pass.

#### Remaining Issues / Next Steps
- The providers endpoint should expose an explicit unavailable reason; until then the UI derives it from `local` and `available`.
- Overview `lastRun` is session-only by design; persistence would need a backend run-history endpoint.
- The `Check now` banner reports the check result but does not auto-poll the background job; users refresh the source list after a queued check.
- Pre-existing: the Shell's global workspace selector and the workbench selector remain independent.

### Client Policy and Summary Tabs

- Date: 2026-12-14
- Status: Complete

#### Context
The six-tab workspace had basic Client policy and Summary containers, but they still used a single combined profile/settings grid and a summary renderer with a simple checker bar. The product brief asked the Client policy tab to make the policy source, client profile, shared provider selection, and the upcoming impact run understandable before it starts. The Summary tab had to present the AI result as reviewable evidence: separate English/Bangla DRAFT blocks, verified citations, explicit quality checks with pass/fail words and icons, a full run record, and honest error explanations with a next step. All values had to come from real API responses.

#### Changes Made
- Rebuilt the Client policy tab around four pieces:
  - `ClientPolicyForm` with industry, drafting tone, jurisdiction, and preferred output language, plus "Save as workspace default" (PUT `/v1/regulatory/profile`). It explains that the profile changes only the wording of drafts, not the comparison or evidence verdict, and shows save success/error notices.
  - Shared `ProviderModelPicker` used by both Client policy and Compare. Both tabs bind to the same provider/model state. Unavailable providers stay disabled with the existing derived reason (missing API key, or no local Ollama models).
  - `PolicySourceCard` reads GET `/v1/regulatory/policies`, groups the labelled SAMPLE policy and workspace policies, supports pasted policy text, shows the selected policy preview, a detected section count, character count, and a warning that SAMPLE data is synthetic.
  - `WhatWillRun` summary that names the comparison context (change and unclear counts, or the bundled crosswalk when no Compare run exists), the selected policy, the provider/model, the profile, and the four plain-language steps (rank, classify, verify in code, keep DRAFT).
- Rebuilt the Summary tab and result renderer:
  - The run button still requires the Compare upload and the existing `analyzeUpload` form still sends `comparison_context` when a comparison exists. The tab now states whether a Compare result will be sent or the server will parse the upload.
  - English and Bangla summaries are separate DRAFT blocks; the Bangla block uses `lang="bn"` and `dir="auto"`. A dedicated warning says a Bangla-speaking reviewer must approve the text before client use.
  - Citations render through `QuoteBlock` with document name, source label, page number, and the verified outcome, plus the model's "supports" note. A note states that a failed exact-quote match would block the result, which matches the backend behaviour.
  - `QualityChecksPanel` renders quote verify rate as verified/total with a percentage, section-ID grounding, safe-language status, metrics-explanation status, and the returned warnings. Each row uses a pass/fail icon and the words "Pass"/"Fail"; the panel has an overall "All checks passed" or "Review needed" state.
  - `AnalysisRunRecord` shows provider, model, request ID (copyable), input/output tokens, cost, and latency. Local Ollama cost remains `$0.000000 (local)`; missing cost is still "Cost not reported".
  - `AnalysisErrorPanel` and `errorCopy.ts` translate rate limits, exhausted budgets, provider outages, rejected credentials, unreadable uploads, and rejected model output into a meaning plus a next step. The panel always includes the server detail, a Retry button, and a link to provider settings, so an error never leaves an empty result area.
- Removed the now-unused `ProfileSettings.tsx`; split new UI into small components so every feature file stays below 250 lines.

#### Reasoning
The profile describes how drafts should read, so it belongs beside the policy source rather than mixed with provider controls. Provider/model state was already shared in `RegulatoryProvider`; extracting the picker makes that sharing explicit and removes duplicate option logic between Compare and Client policy. The section count is derived from markdown headings or numbered policy items because the policies endpoint returns `body_markdown` but no section-count field; the UI says "Section count not reported" instead of inventing a number. Summary quality rows mirror the exact `quality_checks` payload, including `metrics_explained`, because the backend appends a deterministic metrics note when the model omits it. Error copy is keyed on the documented provider messages because the frontend currently stores the message string, not the HTTP status; the default branch still guarantees a next step.

#### Files Affected
- `frontend/src/features/regulatory/components/ClientPolicyTab.tsx` - tab layout, shared provider card, policy source, and run summary.
- `frontend/src/features/regulatory/components/ClientProfileForm.tsx` - profile fields, explanation, save action, notices.
- `frontend/src/features/regulatory/components/PolicySourceCard.tsx` - grouped policy picker, preview, section/character counts, sample warning.
- `frontend/src/features/regulatory/components/WhatWillRun.tsx` - plain-language impact-run summary.
- `frontend/src/features/regulatory/components/ProviderModelPicker.tsx` - shared provider/model controls.
- `frontend/src/features/regulatory/components/CompareOptions.tsx` - now uses the shared provider/model picker.
- `frontend/src/features/regulatory/components/SummaryTab.tsx` - file/comparison context, error panel, result states.
- `frontend/src/features/regulatory/components/AnalysisResult.tsx` - DRAFT blocks, citations, quality checks, Bangla warning, run record.
- `frontend/src/features/regulatory/components/AnalysisErrorPanel.tsx` - explained error state with retry/settings actions.
- `frontend/src/features/regulatory/components/QualityChecksPanel.tsx` - pass/fail quality rows and warnings.
- `frontend/src/features/regulatory/components/AnalysisRunRecord.tsx` - provider/model/request/token/cost/latency record.
- `frontend/src/features/regulatory/errorCopy.ts` and `errorCopy.test.ts` - error explanation mapping and tests.
- `frontend/src/features/regulatory/policyHelpers.ts` and `policyHelpers.test.ts` - policy section counting and tests.
- `frontend/src/features/regulatory/components/ProfileSettings.tsx` - removed.
- `frontend/src/features/regulatory/components/Workbench.tsx` - new Client policy/Summary props and shared onNavigate wiring.
- `frontend/src/pages/regulatory-changes.css` - client policy grid, policy preview, run summary, quality rows, citation, run-record, and error styles.

#### Technical Details
- No endpoint, request field, or response field changed. The Client policy save still calls PUT `/v1/regulatory/profile`; the policy list still comes from GET `/v1/regulatory/policies`; the Summary run still uses the existing multipart `analyze-upload` form.
- `countPolicySections` counts numbered body items first, then level-2+ markdown headings. It is presentation-only and never alters the policy text sent to the backend.
- `QualityChecksPanel` treats quotes as passed only when `total_quotes > 0` and `verified_quotes >= total_quotes`, so a missing-citation response is not shown as a pass.
- The error panel relies on `explainApiError(message)`. Order matters: rate limit, budget, credentials, outage, upload/extraction, schema, then a safe default. Every branch returns `title`, `meaning`, `nextStep`, and `detail`.
- Summary citations are rendered as verified because the backend's `_validate_result` rejects the whole response when any citation fails exact source matching; the UI does not fabricate per-citation verification state.
- The shared provider picker disables provider/model controls when Compare has AI labeling off and still shows the catalog's unavailable providers with a reason.

#### Impact
Staff can now choose the actual policy source and profile, see the SAMPLE badge and preview, understand that provider state is shared with Compare, and read a plain-language description of the impact run before starting it. The Summary tab now reads like an evidence package: DRAFT labels, a Bangla-language warning, real quality checks, verified citations, a complete run record, and actionable error explanations. Large or failed runs no longer leave a blank panel.

#### Verification
- `npx tsc --noEmit` in `frontend/`: passed.
- `npm test` in `frontend/`: passed, 26 tests (13 existing, 6 comparison, 3 policy, 4 error-copy).
- `npm run build` in `frontend/`: passed, 691 modules.
- Searched feature sources for `any`: no type-level `any` found.
- Largest feature file is 236 lines (`Workbench.tsx`); all files remain below 250 lines.
- Not verified: a live browser pass against the backend with a real provider outage, a real rate limit, a real budget rejection, and a real Bangla summary. The copy and error mapping are unit-tested, and the components compile, but visual spacing in the two-column policy/provider layout and the quality rows still needs a manual pass.

#### Remaining Issues / Next Steps
- `explainApiError` matches on message text because the frontend API client does not preserve the HTTP status in regulatory state. Persisting `ApiError.status` would make the mapping more robust.
- The policies endpoint still does not return a section count; the UI derives it from markdown and can only say "Section count not reported" for unstructured policies.
- The provider catalog still has no explicit unavailable-reason field; the UI continues to derive that reason from `local` and `available`.

## Impact tab charts/matrix/table and new Review decision workflow

- Date: 2026-12-14
- Status: Implemented in the frontend; backend endpoints and payloads unchanged.

### Context
The Regulatory workspace had six tabs. Compare, Client policy, and Summary were upgraded, but Impact was still a run header plus a flat list of finding cards. There was no dedicated place to make the human Step 6 decision. Findings were visible but could not be approved, edited, or rejected from the seven-tab workspace, even though the backend already persisted decisions with `expected_version`, rejection re-drafting, and append-only audit events.

### Changes Made
- Added a seventh `Review` tab to `Workbench`, placed between Impact and Summary. Overview remains the default tab. Selecting a row in the Impact findings table stores `selectedFindingId` in `RegulatoryProvider` and opens that finding in Review.
- Rebuilt Impact around:
  - `ImpactRunPanel`: policy source and SAMPLE state, profile summary (industry, tone, jurisdiction, language), provider/model context, run button, per-impact-status counts, last summary, and latest finding.
  - `ImpactSummaryCards`: post-run provider, model, quote verify rate, policy label, SAMPLE badge, English summary, and Bangla action plan in a separate `lang="bn"` DRAFT block.
  - `ImpactCharts` (lazy ECharts): stacked bars per impact status split by change type, plus a review-state bar chart. Each is inside `ChartCard`, so both charts have a text summary and a chart/table toggle.
  - `ImpactMatrix`: change-type rows × four impact-status columns with clickable counts, row/column totals, active-cell state, and a clear-filter action. Clicking a count sets `changeType` + `impact` filters.
  - `ImpactTable`: sortable DataTable with new ID, old ID, change type, impact-status chip, confidence, review state, and policy label. Rows open Review on click or keyboard activation.
  - `FindingsToolbar`: review-state, impact, change-type, SAMPLE-only, and text-search filters.
- Added the Review workflow:
  - Two-column desktop layout (findings rail + detail pane) that stacks on smaller screens. The rail filters by review state, impact status, SAMPLE, and search; rows are sorted lowest confidence first and mark `Needs human review`.
  - `ReviewDetail`: old → new IDs, change-type chip, regulation and policy quotes with location, policy label and page, DRAFT/SAMPLE badges, impact chip, confidence, rationale, editable-draft summary, Bangla summary, verification note, and collapsed revision history.
  - Sticky Approve/Edit/Reject bar with disabled controls and a reason when the signed-in user lacks `ai.review`.
  - `ApproveDialog`: names the reviewer and time that will be recorded, optional comment, and the reminder that approval is not a compliance certification.
  - `EditFindingDialog`: both draft fields editable, previous values visible through "Show previous version", saved as `edited_policy_update` and `edited_remediation_task`.
  - `RejectDialog`: rejection comment required at 10+ characters, "Redraft on reject" switch bound to `redraft_on_reject`, and copy explaining that the finding returns for redrafting.
  - `ReviewHelpDialog` and `useReviewKeyboard`: J/K move through the queue, A/E/R open the matching dialog, and shortcuts are ignored while typing or while a dialog is open.
  - A success toast plus automatic advance to the next finding after each saved decision, backed by a persistent "Review decision saved" banner so the outcome (including `budget_exhausted`) stays visible after the toast expires.
  - Version conflicts still send `expected_version`; on 409 the dialog closes and the Review banner shows "Someone else changed this finding" with a Reload findings action.
  - Both Impact and Review say when the findings list reaches the API cap of 100.
- Data/type changes:
  - `FindingFilters` now carries `changeType`; `filterFindings` applies it case-insensitively.
  - `DecisionPayload` carries `redraft_on_reject`; `useDecision` accepts `redraftOnReject`, returns a `conflict` flag, and keeps a 10-character rejection check.
  - `RevisionEntry` exposes optional previous policy/task text from the backend history.
  - `ImpactSummary` carries the policy label; the impact response type now includes `source.policy_file`.
  - `RegulatoryProvider` stores `selectedFindingId` and a `selectFinding` action.
- Added `findingReadiness`, `sortForReview`, `reviewStateLabel`, and shared impact/review ordering constants to `helpers.ts`, with tests.
- Removed the unused legacy `frontend/src/pages/RegulatoryImpactCharts.tsx` and `frontend/src/features/regulatory/components/FindingCard.tsx`.
- Added responsive Impact/Review styles to `frontend/src/pages/regulatory-changes.css`.

### Reasoning
The backend already had the complete decision contract (`approve`/`edit`/`reject`, `expected_version`, `edited_policy_update`, `edited_remediation_task`, `redraft_on_reject`, revision history, and audit events). Building the Review surface against that contract avoids API changes and keeps the append-only audit path intact. Permission gating uses `/v1/me` membership permissions because the frontend already receives `permissions` per workspace; the backend still enforces `ai.review`, so a stale client cannot save a decision. The matrix uses the persisted findings rather than the comparison result because Step 3 impact rows are what a reviewer can actually decide. A conflict closes the dialog so the Reload banner is visible instead of hiding behind a modal. The review queue sorts by confidence because low-confidence rows need the most attention; `Needs human review` is marked from the verification note and required-quote rules rather than inferred from the label alone.

### Files Affected
- `frontend/src/features/regulatory/components/ImpactTab.tsx` - rebuilt run context, summary, charts, matrix, filters, table, export, and cap notice.
- `frontend/src/features/regulatory/components/ImpactRunPanel.tsx` - policy/profile/provider context and run controls.
- `frontend/src/features/regulatory/components/ImpactSummaryCards.tsx` - post-run provider/model/verify-rate/SAMPLE summary and Bangla block.
- `frontend/src/features/regulatory/components/ImpactCharts.tsx` - lazy ECharts stacked-status and review-state charts.
- `frontend/src/features/regulatory/components/ImpactMatrix.tsx` - clickable change-type × impact matrix.
- `frontend/src/features/regulatory/components/ImpactTable.tsx` - sortable findings table.
- `frontend/src/features/regulatory/components/FindingsToolbar.tsx` - shared impact filters.
- `frontend/src/features/regulatory/components/ReviewTab.tsx` - review queue, active finding, dialogs, toasts, auto-advance, conflict handling.
- `frontend/src/features/regulatory/components/ReviewFilters.tsx` - review-state/impact/search/SAMPLE filters.
- `frontend/src/features/regulatory/components/ReviewFindingList.tsx` - ordered review rail with readiness markers.
- `frontend/src/features/regulatory/components/ReviewDetail.tsx` - regulation/draft panes and sticky decision bar.
- `frontend/src/features/regulatory/components/ApproveDialog.tsx` - approval confirmation and optional comment.
- `frontend/src/features/regulatory/components/EditFindingDialog.tsx` - editable draft fields with previous-version toggle.
- `frontend/src/features/regulatory/components/RejectDialog.tsx` - rejection comment validation and redraft switch.
- `frontend/src/features/regulatory/components/ReviewHelpDialog.tsx` - keyboard shortcut help.
- `frontend/src/features/regulatory/hooks/useReviewKeyboard.ts` - J/K/A/E/R handling with typing/dialog guards.
- `frontend/src/features/regulatory/hooks/useDecision.ts` - redraft flag, 409 conflict flag, 10-character rejection check.
- `frontend/src/features/regulatory/helpers.ts` and `helpers.test.ts` - change-type filter, readiness, review ordering, labels, and tests.
- `frontend/src/features/regulatory/state/RegulatoryProvider.tsx` - `selectedFindingId` and `selectFinding`.
- `frontend/src/features/regulatory/types.ts` - `FindingFilters.changeType`, `DecisionPayload.redraft_on_reject`, previous revision fields, impact policy label.
- `frontend/src/features/regulatory/components/Workbench.tsx` - Review tab, permission state, selected-finding navigation, new Impact props.
- `frontend/src/pages/regulatory-changes.css` - Impact matrix/charts/summary and Review two-column/dialog/keyboard styles.
- `frontend/src/pages/RegulatoryImpactCharts.tsx` and `frontend/src/features/regulatory/components/FindingCard.tsx` - removed as unused.
- `product_update.md` - this entry.

### Technical Details
- Impact decision calls still go to `POST /v1/regulatory/findings/{finding_id}/decision`; the frontend now sends `redraft_on_reject` only for rejections. The backend defaults it to `true` and returns `redrafted` plus `redraft_skip_reason`.
- The backend stores revision entries with `previous_policy_update` and `previous_remediation_task`. `EditFindingDialog` walks revision history backwards and shows the most recent previous text.
- `filterFindings` compares change types case-insensitively because persisted `change_type` values can be labelled strings such as `Changed / relocated`, not only the seven lowercase identifiers.
- `findingReadiness` treats `needs_human_review` as always needing review; `evidence_found` and `conflict` rows also need a surviving policy quote. `evidence_missing` can be ready with only a regulation quote because the missing policy evidence is the finding itself.
- The matrix filter and the Review rail filters are independent state. A row opened from Impact keeps `selectedFindingId`, so Review focuses that finding unless a filter hides it.
- Rejections are still saved when `redraft_on_reject` is true but the AI budget is exhausted; the UI displays `budget_exhausted` in the toast. With the `mock` provider the backend intentionally does not re-draft, so the toast reports that the draft was not re-generated.
- The findings list is capped at 100 server-side; the UI explains the cap only when it actually sees 100 rows.

### Impact
Reviewers can now see the mapping evidence, the DRAFT policy amendment, and the remediation task in one place, then approve, edit, or reject with an audit-safe payload. Non-reviewer roles get a read-only view instead of a failed request. Impact is now a working analysis surface with a matrix, charts, and a filterable findings table rather than a flat card list.

### Verification
- `npx tsc --noEmit` in `frontend/`: passed.
- `npm test` in `frontend/`: passed, 32 tests across 4 files.
- `npm run build` in `frontend/`: passed, 704 modules.
- Searched the regulatory feature sources for `any`: no type-level `any` found.
- Not verified: a live browser pass with a real provider, a real 409 version conflict between two sessions, a real rejection re-draft, and the `budget_exhausted` path. The JSX compiles, the readiness/filter/decision helpers are unit-tested, and the backend contract was checked by reading `regulatory.py`.

### Remaining Issues / Next Steps
- The Review rail does not paginate; it shows the same 100-row API window as Impact and relies on the cap notice.
- Keyboard shortcuts do not include a direct "open next needs-review item" command; J/K follows the current filtered order.
- The frontend permission check uses the cached `/v1/me` permissions. If a role changes during a session, the server still returns 403/404 and the error banner explains the failure, but the buttons remain enabled until the next `/me` refresh.
- A manual visual pass is still needed for the chart/table toggles, the sticky bar on small screens, and Bangla text wrapping in the detail pane.
=======

### Live Ollama Integration Check & Thinking-Mode Fix

- **Date:** 2026-12-07
- **Status:** Verified live against local Ollama (`gemma4:12b` and `llama3.2:1b`).

#### Context
Live testing of `OllamaProvider` against the running local Ollama daemon (`http://localhost:11434`) revealed that thinking-capable models (`gemma4:12b`, `qwen3.5:9b`) spent token budget inside `message.thinking`, causing `message.content` to be truncated or empty (`ProviderError: Ollama returned empty structured output`).

#### Changes Made
- **`backend/tensor_ops/ai/provider.py`:** Added `"think": False` to `OllamaProvider.generate_structured()` `/api/chat` payload so thinking-capable local models emit structured JSON directly in `message.content` without exhausting `num_predict` on internal reasoning tokens.

#### Verification
- Live probe (`http://localhost:11434/api/tags`): `list_ollama_chat_models()` filtered out `nomic-embed-text:latest` and returned 19 chat models; `probe_ollama_model()` selected `gemma4:12b`.
- Non-thinking model compatibility (`llama3.2:1b` with `think=False`): HTTP 200 valid JSON.
- Live `OllamaProvider.generate_structured()` with `gemma4:12b`: **Passed** (`provider="ollama"`, `model="gemma4:12b"`, valid schema-constrained JSON, `input_tokens=31`, `output_tokens=37`, `cost=0.0`).
- Unit tests (`pytest --noconftest` — 14 passed) and `ruff check tensor_ops/ai/provider.py` (0 errors): **Passed**.


### Full Docker End-to-End Verification & Gemini / Compose Fixes

- **Date:** 2026-12-07
- **Status:** Verified end-to-end inside Docker (`db`, `migrate`, `api`) with live Gemini API (`gemini-3.5-flash`) and PostgreSQL 16.

#### Context
User added a Gemini API key to `.env` and requested verifying all features end-to-end using Docker.

#### Issues Found & Fixed During Docker Testing
1. **`docker-compose.yml` env & role alignment:**
   - Fixed `RegDelta_DATABASE_URL` to use lowercase PostgreSQL role `regdelta_app` (matching `deploy/initdb.sql`) and `db` host instead of host `localhost` overrides.
   - Added passthroughs for `RegDelta_GEMINI_API_KEY`, `RegDelta_GEMINI_MODEL`, `RegDelta_OLLAMA_BASE_URL` (`http://host.docker.internal:11434`), `RegDelta_OLLAMA_MODEL`, `RegDelta_AI_FALLBACK_CHAIN`, and `regulatory_watch` in `worker-ai`.
2. **Gemini default model & `analyze-impact` JSON truncation (`config.py`, `ai/provider.py`, `api/routers/regulatory.py`):**
   - Updated default `gemini_model` from deprecated `gemini-2.5-flash` (which returned HTTP 404) to `gemini-3.5-flash-lite` (`.env` override `gemini-3.5-flash` also verified).
   - Updated `GeminiProvider.generate_structured()` to strip optional markdown code fences before `json.loads()`, and increased `analyze-impact` `max_output_tokens` from `5200` to `8192` so 12-candidate responses do not truncate mid-JSON.

#### Verification (Docker Compose `db` + `migrate` + `api`)
- **Migrations & Demo Seed:** `alembic upgrade head` (through `0004`) + `seed --demo` succeeded (`seed complete`).
- **Auth & Tenant Scoping:** `/v1/dev/login` + `/v1/me` HTTP 200.
- **AI Providers Catalog (`/v1/regulatory/ai-providers`):** Confirmed `gemini: (True, 'gemini-3.5-flash')` and fallback chain `['gemini']`.
- **Step 1 Watch (`/v1/regulatory/watch-sources/check`):** HTTP 200, SHA-256 tracked.
- **Client Profile (`/v1/regulatory/profile`):** `PUT` persisted `Bangladesh Bank ICT Guidelines`.
- **Policies (`/v1/regulatory/policies`):** Returned `SAMPLE` policy (`is_sample=True`).
- **Steps 4–5 Analyze Upload (`/v1/regulatory/analyze-upload`, Gemini):** HTTP 200 (`gemini-3.5-flash`, `quotes_verified=1.0`, `metrics_explained=True`, `has_bangla=True`, `3` draft actions).
- **Ollama -> Gemini Fallback inside Docker:** `/v1/regulatory/analyze-upload` with `provider_override=ollama` automatically fell back to `gemini` (`gemini-3.5-flash`) with HTTP 200 when host Ollama was unreachable from the container.
- **Steps 3–6 Analyze Impact + Persistent Decisions (`/v1/regulatory/analyze-impact` & `/decision`):** HTTP 200 (`12` mapped findings, `verify_rate=1.0`, `is_sample=True`), followed by `edit`, `approve`, and `reject` all returning HTTP 200 with persisted `approved` / `rejected` states.
- **Upload Malware Scanner:** EICAR test upload rejected with HTTP 422 (`Eicar-Test-Signature FOUND (dev scanner)`).
- **Ruff Lint:** `ruff check` passed with 0 errors.

### Flag substantive wording differences in high-overlap matches

- **Date** — 2026-12-05
- **Status** — Implemented and verified locally.

#### Context

The comparison engine could label a pair as renumbered or unchanged when one section merely contained all the words from a shorter section. For example, the NIST PDF matched PR.DS-1 with PR.DS-01 at 100% overlap even though the new text adds confidentiality, integrity, and availability.

#### Changes Made

High-overlap pairs now go to review when the shared tokens cover less than the existing high-similarity threshold of the longer section, or when obligation or negation words change. A same-ID pair requires equal normalized wording to be classified as unchanged.

#### Reasoning

Token overlap is useful for finding candidate pairs. Coverage of the longer section gives reviewers a way to distinguish a likely wording change from a simple renumbering.

#### Files Affected

- `backend/tensor_ops/services/regulatory_compare.py` adds the coverage check when assigning the change type.
- `backend/tests/test_regulatory_compare.py` exercises coverage, stable IDs, renumbering, and the upload API.

#### Technical Details

Pair assignment still uses the existing overlap score and current matching thresholds. Classification checks counts of selected obligation and negation terms before the longer-section coverage check. For this check, “must” and “shall” are grouped. Reasons and word diffs are returned through existing response fields.

#### Impact

PR.DS-1 to PR.DS-01 now appears as unclear with 50% coverage of its longer section. The API continues using the established response fields.

#### Verification

Reproduced the wrong label for both appended text and a switch from “must” to “may.” Nine focused tests and backend lint passed, including the bundled NIST upload and synthetic cases for a weakened obligation, negation, and equivalent obligation wording.

#### Remaining Issues / Next Steps

Review borderline and genuine renumbered rows on other datasets before extending the heuristic.

### Keep uploaded NIST comparison text inside the CSF Core

- **Date** — 2026-12-05
- **Status** — Implemented and verified locally.

#### Context

The upload parser read through the end of the PDF after the last section. On the bundled NIST file it included the Tiers appendix and glossary in RC.CO-04. It also accepted duplicate IDs and overwrote the earlier description.

#### Changes Made

Use the standalone CSF Core and CSF Tiers headings as extraction boundaries when they are present. Reject duplicate normalized Core IDs with an explicit HTTP 422 message before comparing sections.

#### Reasoning

Only Core descriptions should contribute to the comparison. Repeated IDs are ambiguous and need a corrected upload.

#### Files Affected

- `backend/tensor_ops/api/routers/regulatory.py` limits extraction to the Core and checks ID uniqueness.
- `backend/tests/test_regulatory_upload.py` uploads the bundled PDF and exercises a duplicate added inside the Core.

#### Technical Details

Only standalone headings establish boundaries, so entries in the table of contents do not truncate the document. The existing title and expected-inventory checks still apply.

#### Impact

The bundled PDF still extracts 106 sections. RC.CO-04 contains its Core description, and an upload with a duplicate Core ID gets a clear explanation before any comparison.

#### Verification

Reproduced both problems against the bundled file and a copy with a repeated section. Backend lint and both upload API tests passed.

#### Remaining Issues / Next Steps

Test other text-export formats if the supported document scope expands.

### Reject content-free and materially altered source quotes

- **Date** — 2026-12-05
- **Status** — Implemented and verified locally.

#### Context

The quote verifier accepted punctuation when it appeared on the cited page. Near-verbatim alignment could also repair a changed deadline or obligation word and return a source passage whose meaning differed from the model's quote.

#### Changes Made

Require at least one letter or number in a cited quote. Reject approximate matches when their changed tokens include digits or selected obligation, negation, or timing words.

#### Reasoning

Formatting and spelling repairs should preserve the intended evidence. Numbers and requirement words can change the meaning of a draft action.

#### Files Affected

- `backend/tensor_ops/api/routers/regulatory.py` strengthens the shared quote verifier.
- `backend/tests/test_regulatory_quotes.py` covers punctuation, zero-width text, changed numbers and obligation words, and legitimate short and near-verbatim quotes.

#### Technical Details

The material-token check applies after an approximate alignment candidate meets the existing similarity threshold. It inspects changed tokens on both sides of that alignment.

#### Impact

Document summaries and policy impact share the stricter verifier. A spelling typo can still resolve to the original source passage.

#### Verification

Reproduced the acceptance of punctuation, a different deadline, and a different obligation before the change. All 14 focused verifier and summary fallback cases and backend lint passed.

#### Remaining Issues / Next Steps

Context and applicability still require human review even when a citation passes verification.

### Flag malformed AI policy findings individually

- **Date** — 2026-12-05
- **Status** — Implemented and verified locally.

#### Context

A malformed model finding could fail the entire policy-impact response. Some invalid confidence values could also be clamped into apparent full confidence, and a boolean page value could be treated as page one.

#### Changes Made

Ignore malformed row IDs and flag individual findings with invalid status, confidence, or source page information. The response keeps the other assessed findings and explains why a specific item needs review.

#### Reasoning

Unsupported model data should neither erase a valid neighboring finding nor be presented with apparent confidence.

#### Files Affected

- `backend/tensor_ops/api/routers/regulatory.py` validates model fields while assembling each policy-impact finding.
- `backend/tests/test_policy_impact_validation.py` covers nonnumeric, NaN, boolean, and out-of-range confidence, malformed status and page values, and an invalid row ID.

#### Technical Details

Confidence is accepted only within the zero-to-one range and a boolean is rejected. Evidence quotations are checked against an integer page number. Verified quotes on otherwise flagged rows remain available for review.

#### Impact

Malformed findings return **Needs human review** instead of blocking the valid parts of the response.

#### Verification

Reproduced HTTP 502 with a malformed model reply. All six focused API cases and backend lint passed after the change.

Rechecked on 2026-12-14 after reconciling with current main. All 24 focused policy workflow, malformed-finding, and quote-repair tests passed. The conflict resolution retains persisted findings, regulation quote checks, and existing review totals.

#### Remaining Issues / Next Steps

Try this behavior with real model outputs when operating the policy-impact API.

### Bound Gemini provider requests and recognize timeouts

- **Date** — 2026-12-05
- **Status** — Implemented and verified locally with scripted provider responses.

#### Context

The backend had a timeout setting, but the Gemini adapter did not pass it to the SDK and environment configuration could not override it. Nested retries could also prolong failed requests and the adapter classified failures using fragments of exception text.

#### Changes Made

Read and validate `RegDelta_AI_TIMEOUT_S`. Configure the Gemini SDK with that per-request timeout and one SDK attempt, and keep transient-response retries bounded at the adapter layer. Report transport or HTTP timeouts as HTTP 504 so the existing document-summary backup can run.

#### Reasoning

A provider request that stalls should reach the existing fallback rather than consume multiple hidden retries. Structured service status codes distinguish quota, availability, credential, and request errors.

#### Files Affected

- `backend/tensor_ops/config.py` reads the optional timeout and rejects nonpositive values.
- `backend/tensor_ops/ai/provider.py` passes the timeout to Gemini and classifies failures.
- `backend/tests/test_gemini_timeout.py` verifies timeout propagation, retry counts, and fallback-compatible status codes.
- `.env.example` documents the optional setting.

#### Technical Details

The configured timeout is in seconds and Gemini's SDK receives milliseconds. It is a per-request setting. An analysis can include additional provider calls, including a fallback or citation repair.

#### Impact

Gemini transport timeouts become eligible for the existing document backup. Existing adapters can also read the optional timeout through the shared settings.

#### Verification

Reproduced the ignored timeout setting before the fix. Twelve focused Gemini and fallback tests and backend lint passed.

Rechecked on 2026-12-14 after reconciling with main. All 13 focused tests passed, including Gemini timeout fallback at the upload endpoint and coexisting Ollama and regulatory watcher settings.

#### Remaining Issues / Next Steps

Measure latency on the deployed service before choosing a tighter timeout than the default.

### Keep verified draft items when a citation fails

- **Date** — 2026-12-05
- **Status** — Implemented in the local checkout.

#### Context

The same accepted NIST PDF produced a summary in one run and no result in another. A single unverifiable AI citation previously withheld the entire draft, including any items supported by verified quotes.

#### Changes Made

The AI now links the English and Bangla summaries and each draft action to citation IDs. The backend checks those references independently. The UI keeps usable results visible, marks affected items **Needs review**, and omits unverified quotes. The entire draft is withheld when no cited evidence verifies.

#### Reasoning

The reviewer can see which items have evidence and which still need a check. Citation repair uses the existing budget and provider so a repair failure can preserve an already verified result.

#### Files Affected

- `backend/tensor_ops/api/routers/regulatory.py` defines the updated summary and repair schemas, checks references, and records repair outcomes.
- `frontend/src/pages/RegulatoryDocumentAnalyzer.tsx` displays review flags and source page numbers for each item.
- `backend/tests/test_ai_and_review.py` covers mixed results, repair outcomes, and withholding when all quotes fail.

#### Technical Details

The summary response keeps the existing fields and adds item-level evidence metadata. Both summaries are withheld when their shared references contain no verified evidence. A single optional repair can replace quotes only for failed citation IDs on their original pages. Existing verified quotes and draft wording are preserved during repair. The original and repair calls are included in available usage telemetry.

#### Impact

AI Summary can show a partial draft when at least one item has verified evidence. Reviewer judgment is still required when deciding whether the passage supports the recommendation.

#### Verification

Eight focused backend cases, Python lint, and the TypeScript/Vite production build passed. Restarted the local backend and uploaded the bundled NIST PDF through the frontend proxy. Comparison returned 106 sections and the live Gemini response returned both summaries with four verified quotes.

The backend suite passed 94 tests with nine demo-pack tests collected separately. Eight demo-pack tests passed. The Type II spreadsheet import assertion failed when run with its module, and the same failure reproduced on the unmodified checkout.

Rechecked on 2026-12-14 after resolving the conflicts with main. The workbench retains its provider routing, profile draft, quality checks, and existing quote safeguards. The profile draft uses the summary's verified evidence references. All 156 backend tests and the frontend build passed. Browser smoke tests with the real NIST PDF and scripted providers verified mixed evidence and complete withholding.

#### Remaining Issues / Next Steps

Mixed verification and complete rejection were exercised with scripted model output because the live Gemini smoke run returned fully verified citations.

### Keep policy impact review counts consistent

- **Date** — 2026-12-05
- **Status** — Implemented and verified locally.

#### Context

Policy impact can reclassify a code-flagged ambiguous pair. The response included the updated row but still displayed the original count of ambiguous pairs.

#### Changes Made

Recompute change-type counts and the remaining unclear count from the final rows after model-assisted classification.

#### Reasoning

Consumers can use the returned counts to summarize the returned rows. Precision and recall still describe the same deterministic section relationships.

#### Files Affected

- `backend/tensor_ops/api/routers/regulatory.py` refreshes policy-impact aggregates.
- `backend/tests/test_regulatory_impact.py` exercises the policy-impact API after a scripted reclassification.

#### Technical Details

The model remains limited to previously unclear pairs. Reclassification updates labels, so the comparison's matched section IDs and relationship metrics stay stable.

#### Impact

The API now reports the number of items that still need classification review.

#### Verification

Reproduced the stale count before changing the code. The focused API test and backend lint passed. The test verifies that an attempted relabel of an already decided pair is ignored and relationship metrics remain consistent.

Rechecked on 2026-12-14. Current main already refreshes these totals. The conflict resolution retains its existing implementation and adds only regression coverage. Seven policy-impact tests passed.

#### Remaining Issues / Next Steps

Review the results when this existing endpoint is wired into a future user-facing workflow.

### Require evidence samples for recorded control tests

- **Date** — 2026-12-05
- **Status** — Implemented and verified locally.

#### Context

A manual test with zero samples could be recorded as a pass. Spreadsheet preview also accepted zero or missing samples and negative deviations, including rows that could fail when the import was applied.

#### Changes Made

Share sample-count validation between manual test recording and spreadsheet import. Invalid import rows are reported by row number so usable rows can still be applied.

#### Reasoning

A recorded test requires actual samples. Preview and apply should agree on which rows are usable.

#### Files Affected

- `backend/tensor_ops/services/assurance.py` shares sample-count validation across both workflows.
- `backend/tests/test_assurance_sample_counts.py` verifies manual rejection and matching preview and apply results.

#### Technical Details

Accept positive samples and deviations between zero and the sample count. Numeric conversion errors are treated as row errors during import.

#### Impact

New zero-sample results are rejected. The change applies to new submissions and imports.

#### Verification

Both new API cases and the existing exception workflow case passed, along with backend lint.

Rechecked on 2026-12-14 after resolving the changelog conflict with main. Both zero-sample regression tests and backend lint passed.

#### Remaining Issues / Next Steps

Existing historical records and ambiguity between multiple controls mapped to one standard reference are separate issues.

### Recover eligible matches left behind by weak assignments

- **Date** — 2026-12-05
- **Status** — Implemented and verified locally against the current bundled and uploaded NIST inventories.

#### Context

A global assignment could choose several below-threshold pairs and discard them, leaving an above-threshold comparison between two unassigned sections behind. A synthetic case then produced a misleading merge.

#### Changes Made

Keep the eligible pairs from the first assignment and run a second assignment over the remaining rows and columns, giving weak pairs zero weight.

#### Reasoning

Previously accepted one-to-one pairs should retain their precedence. A second pass recovers eligible comparisons before grouping or classifying sections as added or removed.

#### Files Affected

- `backend/tensor_ops/services/regulatory_compare.py` adds the residual assignment.
- `backend/tests/test_regulatory_assignment.py` reproduces the weak-pair displacement case.

#### Technical Details

The second pass uses the existing deterministic matching threshold. A candidate must also reach that threshold on balanced token coverage (twice the shared token count divided by the two token counts). This prevents a short excerpt from displacing a split or merge by itself. OLIR relationships are used only for evaluation.

#### Impact

Some residual sections pair instead of becoming groups or unpaired rows. The API response format is unchanged.

#### Verification

The new regression test and backend lint passed. On bundled NIST inventories, precision moved from 56.0% to 62.5% and recall from 18.06% to 19.35%. On the bundled PDF upload, precision moved from 53.06% to 53.19% and recall from 16.77% to 16.13%. With the separate Core-only parsing change, both sides of the comparison still showed an uploaded-PDF trade-off of one fewer true positive and one fewer false positive.

Rechecked on 2026-12-14 with current main and the Core-only upload parser. All 12 comparison and upload tests passed. For the 155 reference relationships, bundled precision rose from 56.00% to 62.50% and recall from 18.06% to 19.35%. With the uploaded PDF, precision rose from 54.90% to 55.10% and recall fell from 18.06% to 17.42%. The upload lost one true positive and one false positive. The PR remains in draft for review of that trade-off.

The revised coverage guard preserves the current uploaded-PDF result of 28 true positives, 23 false positives, 54.90% precision, and 18.06% recall. Bundled results improve from 28 to 30 true positives and from 22 to 18 false positives. All 13 focused comparison and upload tests passed.

#### Remaining Issues / Next Steps

Measure matching quality on other framework inventories before broadening the heuristic.
>>>>>>> origin/main


### Shared text wrapping and responsive component sizing

- Date: 2026-12-20
- Status: Implemented. Visual verification covers the local development session's available states.

#### Context

Long labels, identifiers and prose could overflow narrow cards and tiles. The shared card rule had no explicit clipping rule. The code metrics used uppercase labels with wide spacing and lacked a minimum-width override.

#### Changes Made

Made cards and layout children shrink and wrap, adjusted tile labels and KPI sizing, and enabled wrapping for code text, buttons and chips. Added a Text stress section to the design showcase with long English, Bangla, client-name, URL and hash samples.

#### Reasoning

Shared component rules keep behavior consistent across the workspace. Existing design typography and surface tokens remain in use.

#### Files Affected

- frontend/src/components/components.css: shared cards, tiles, tables, overlays, controls and code text.
- frontend/src/styles.css: layout children and legacy cards and tiles.
- frontend/src/styles/tokens.css: Bangla wrapping.
- frontend/src/pages/regulatory-changes.css: regulatory metric tiles and chips.
- frontend/src/pages/DesignSystemShowcase.tsx: text stress samples and interactive overlays.
- product_update.md: this entry.

#### Technical Details

Tables retain a horizontal scrolling container. KPI font sizes use clamp with container-relative sizing. Cards allow content to expand and overlays scroll when needed. The stress hash is 64 characters, the URL is 120 characters and the English paragraph is 300 characters.

#### Impact

Long text can wrap inside shared components. Legacy tile labels use normal letter spacing and sentence case supplied by their callers.

#### Verification

The production build passed and all 35 frontend tests passed in an isolated temporary frontend copy. The build generates NIST data, so the workspace copies were left untouched.

All seven regulatory tabs were rendered at 1440, 1024, 640 and 390 CSS pixels in both themes. Browser measurements found no overflow in the measured shared boxes. Equivalent half-width CSS viewports were also checked for 200% layout behavior. Native Chrome reached 200% zoom, but further native interaction was interrupted by a user-input notification. The full native zoom matrix remains unverified.

The local session was not signed in to the API, so populated findings, comparison and policy states were unavailable. Screenshots of the available tab states were captured in both themes.

#### Remaining Issues / Next Steps

Check populated workspace states and open dialogs and drawers with actual long content at all four widths and native 200% zoom. Confirm no clipped labels, quotes, table cells or Bangla text and verify wide tables scroll within their containers.

## 2026-12-20 ? Regulatory Overview/Compare dashboard (real-data charts)

- Date: 2026-12-20
- Status: Implemented in workspace (build/tests passed). Not committed. Visual/browser verification pending.

### Context
- User request: turn the Regulatory workspace Overview tab into a real-data visual dashboard and replace the Compare tab's text-only accuracy tiles with charts. Constraints included: use real data only (no invented values); reuse dependency-free SVG components in rontend/src/charts.tsx after checking token use; keep ECharts only where already used; no new ECharts chart types without asking; wrap charts in ChartCard (title, one-sentence takeaway, "view as table" toggle, tooltip, sample-size note); follow overflow-fix/overflow rules; add unit tests for pure helpers (histogram binning, outcome segments, sentence generation); report bundle size before/after; show reference NIST baseline as a separate "Reference baseline (lexical)" card (never merged with uploaded-run metrics); label every measurement with method and sample size.
- Approval conditions also required: 3-stage implementation with 
pm run build + 
pm test after each stage (stop/report on failure); unclear band/threshold read from comparison response/per-item unclear flag (no hard-coded 0.3 or numeric range; if no threshold, label "flagged unclear by the comparison" and mark no number); session runs in-memory only (newest 20, cleared on sign-out/workspace change, metadata only, mock tagged/excluded from headline numbers); findings cap note at 100; --st-*/--series-* aliases in styles.css as legacy aliases pointing to design.md tokens (add to 	okens.css/design.md only if real new token needed); charts.tsx importers checked and extensions backward compatible; KPI "Changes found" shows total and states reworded counted separately as "No action"; reference baseline card shows label/method exactly as in 
istRegulatoryData.json plus sample size (11,448 pairs) and gold count (155); dev-only #/design fixture labeled "Sample fixture, not real data" (must not ship in prod bundle, verify via dist grep); record Overview move from ECharts to SVG components and why.

### What changed
- Added pure dashboard helpers (rontend/src/features/regulatory/dashboardHelpers.ts): 0.1 similarity binning (inSimilarities), gold-set outcome segments (outcomeSegments), plain sentence generator (comparisonOutcomeSentence), change-type counts with reworded tracked separately (changeTypeCounts), Code/AI classification counts (classificationCounts), unclear detection/range helpers (isUnclearChange, hasUnclearItems, unclearBinRange), 
atioPercent.
- Added unit tests (rontend/src/features/regulatory/dashboardHelpers.test.ts) covering histogram binning (empty/boundaries/clamp), outcome segments, sentence generation (incl. 0-gold/singular), change-type counts (reworded separate), classification counts, unclear range.
- Extended rontend/src/charts.tsx with backward-compatible optional props only: Gauge gained max, alueLabel, riaLabel, 
ote, color (defaults preserve prior behavior). Added keyboard focus/blur tooltip handling on Donut and StackedBars segments (mouse behavior retained; no exports removed/renamed).
- Added legacy chart/status aliases in rontend/src/styles.css pointing to design.md tokens only (no new hex): --soft, --ink, --muted, --surface-solid, --st-good/warning/critical/serious/neutral/na, --series-1..4. No 	okens.css / design.md section-9 token additions were needed.
- Overview tab (OverviewTab.tsx) reworked into a real-data dashboard: KPI row (Changes found = total, states includes reworded and reworded counted separately as "No action"; Unclear; Awaiting review; Approved or edited; Citation verify rate) with source/hint labels; "Showing the first 100 findings." note when findings length is 100. "This session" table shows run metadata only (time, task, provider, model, tokens in/out, cost, latency, request ID), newest 20, in-memory only; mock runs tagged MOCK.
- Overview charts (OverviewCharts.tsx) replaced with dependency-free SVG/token charts wrapped in ChartCard (title, one-sentence takeaway, view-as-table toggle, tooltip, sample-size note): precision/recall gauges scored against N NIST OLIR relationships; outcome bar over gold set (Matched TP / Missed FN) + plain sentence; separate "Reported but not in NIST's list" (FP) marker; low-recall warning (icon+text, warning tone, not hidden/softened) when recall < 0.5; separate "Reference baseline (lexical)" card using only static 
istRegulatoryData.json label/method/sample size (11,448 pairs)/gold (155), never merged with uploaded-run metrics; change-type sorted horizontal bars; similarity histogram (0.1 bins) with unclear items shaded/labeled by per-item flag and threshold labeled "flagged unclear by the comparison" (no numeric threshold shown because response has none); Code vs AI model stacked bar; impact-status-by-change-type matrix; review funnel (awaiting/approved/edited/rejected); citation verification gauge (real analysis quality checks verified/total).
- Compare tab (ComparisonMetrics.tsx): replaced seven text tiles with the same two gauges + outcome bar and kept exact numbers in a table below (precision, recall, TP, FP, FN, predicted relationships, gold N, unclear matches). Low-recall warning retained (icon+text).
- Session run state: 	ypes.ts extended with optional 
equestId/mock on LastRun; RegulatoryProvider.tsx stores in-memory 
uns[] (newest 20), clears on workspace/tenant change and clears on sign-out/token-absent effect; useRegulatoryActions.ts appends real run metadata on analysis/impact completion and tags mock (provider === "mock"). No file text or model output stored.
- Dev-only fixture: rontend/src/features/regulatory/components/DashboardFixture.tsx (labeled "Sample fixture, not real data") lazily mounted in DesignSystemShowcase.tsx only when import.meta.env.DEV; realistic sample values (106-section-shaped comparison, long IDs, 19 unclear, precision/recall below 0.5, 20 findings across all review states). Dist grep for fixture strings returned no matches.

### Decision: Overview moved from ECharts to SVG components (owner-requested deviation)
- AGENTS.md chart policy states: "Apache ECharts (echarts, lazy-loaded) is the single standard for all new dynamic analytical/regulatory charts. Legacy SVG components (charts.tsx) are retained strictly for static engagement gauges."
- The product owner explicitly requested this deviation for this task: "reuse dependency-free SVG components in rontend/src/charts.tsx ... Keep ECharts only where already used. Do not register new ECharts chart types without asking." The implementation followed the owner's instruction.
- Why SVG components were used for Overview here: the requested visuals (gauges, outcome bar, sorted horizontal bars, similarity histogram with unclear shading, stacked classification bar, matrix/funnel, citation gauge) map directly to existing dependency-free charts.tsx primitives/patterns and keep the Overview chart bundle small and token/CSS-var driven without registering new ECharts chart types. ECharts remains in place where already used (RegulatoryAnalyticsCharts.tsx, ImpactCharts.tsx); OverviewCharts.tsx no longer imports ECharts.
- Bundle size impact (before -> after this work): index.css 76.85 kB gzip 11.69 -> 83.33 kB gzip 12.75; index.js 389.83 kB gzip 111.54 -> 397.71 kB gzip 113.90; OverviewCharts chunk 3.49 kB gzip 1.60 (ECharts-based) -> 20.77 kB gzip 5.43 (SVG dashboard; ECharts no longer imported by OverviewCharts); chartTokens/ECharts vendor chunk remains 492.61 kB gzip ~168.34 (still used by RegulatoryAnalyticsCharts/ImpactCharts).

### Files changed / added
- New: rontend/src/features/regulatory/dashboardHelpers.ts (148 lines)
- New: rontend/src/features/regulatory/dashboardHelpers.test.ts (121 lines)
- New: rontend/src/features/regulatory/components/DashboardFixture.tsx (97 lines, dev-only fixture)
- New: prompts/dashboard-plan.md (112 lines)
- Changed: rontend/src/charts.tsx (277 lines)
- Changed: rontend/src/styles.css (797 lines)
- Changed: rontend/src/features/regulatory/types.ts (234 lines)
- Changed: rontend/src/features/regulatory/state/RegulatoryProvider.tsx (208 lines)
- Changed: rontend/src/features/regulatory/hooks/useRegulatoryActions.ts (125 lines)
- Changed: rontend/src/features/regulatory/components/OverviewTab.tsx (177 lines)
- Changed: rontend/src/features/regulatory/components/OverviewCharts.tsx (556 lines)
- Changed: rontend/src/features/regulatory/components/ComparisonMetrics.tsx (153 lines)
- Changed: rontend/src/features/regulatory/components/Workbench.tsx (263 lines)
- Changed: rontend/src/pages/regulatory-changes.css (2413 lines)
- Changed: rontend/src/pages/DesignSystemShowcase.tsx (362 lines)
- Not changed (intentional): design.md/	okens.css (no real new token needed), backend files.

### Verification
- 
pm test (frontend): PASS ? 5 test files, 46 tests passed.
- 
pm run build (frontend): PASS ? ite v6.4.5 production build, 706 modules transformed, built in 13.49s.
- Stage gate note (process miss): build+test were run after stage (a) and after combined (b)+(c) changes; a separate build+test gate was not run immediately after stage (b) before stage (c) edits.
- dist/ grep for fixture strings ("Sample fixture, not real data" / "DashboardFixture" / "fixture-sha256-sample-not-real") returned no matches.

### Not verified
- No browser/visual runtime verification: did not render/check Overview/Compare/#/design fixture in an actual browser at 1440/1024/640/390 px or in both themes.
- Dashboard/Assurance/Analytics visual regression not confirmed after charts.tsx extension (importers confirmed and build/typecheck/tests pass; no visual render).
- Keyboard/focus tooltip behavior added to Donut/StackedBars not manually interaction-tested in browser (code-level only).
- Sign-out run-clearing effect not runtime-tested in a live signed-in/out flow (code-level only; relies on hasToken() and state update).
- Real-data end-to-end behavior not verified against live backend/API responses (only type/build/unit tests).
- No lint command was run (not requested; 
pm test/
pm run build were run).
## 2026-12-20 ? Login page and vector BrandMark redesign

- Date: 2026-12-20
- Status: Implemented and verified locally (browser + build + tests). Not committed.

### Context
- Owner request: replace the login logo and page with a professional, simple design with no decoration; use only `design.md` tokens; keep the PNG for README/social previews only; show a plan first and wait for approval (approved).
- Facts confirmed in code: `frontend/public/regdelta-logo.png` is 1536x1024 with an opaque black background and substantial empty space; at 260 px wide the mark is roughly 100 px tall and the white "Reg" text disappears on the light theme. `frontend/public/regdelta-emblem.svg` is **not** a vector: it is `<svg viewBox="430 170 680 430"><image href="regdelta-logo.png" .../></svg>`, i.e. a crop of the same PNG. Inlining it verbatim would keep the black rectangle and unreadable light-theme text.
- Backend reality: only `POST /v1/auth/login` exists. There is no signup, invite, password-reset, or password-storage endpoint, so the UI must not offer those controls.

### Changes Made
- Added `frontend/src/components/BrandMark.tsx`: an inline vector shield/delta emblem (`currentColor` outline, `--brand-red` delta stroke) plus a live-text wordmark ("Reg" in `--text`, "Delta" in `--brand-red-text`). Sizes `sm` / `md` / `lg`; decorative SVG is `aria-hidden` so callers own the accessible name.
- Replaced the emblem `<img>` in the sidebar (`frontend/src/app/Shell.tsx`) with `BrandMark size="sm"`; added `BrandMark` to the Login page (`lg`) and the 404 page (`md`). The PNG is no longer referenced by any UI source; it remains on disk for README and social previews.
- Rebuilt `frontend/src/pages/Login.tsx`: two-panel layout at 960 px and wider, stacked below. Left panel uses `--surface-1` with a 1 px `--border` and contains the `lg` BrandMark, the tagline "When a regulation changes, know exactly what to update.", three proof points, and "Demo environment. Sample data only." Right panel is a vertically centred form card capped at 420 px.
- Form: labelled Email and Password fields with `autoComplete="username"` / `"current-password"`; show/hide toggle; caps-lock hint; busy primary button (spinner + unchanged label, `aria-busy`); one generic `Incorrect email or password` message for credential rejection; distinct messages for rate limiting (429) and network failure (`TypeError`); `aria-live="polite"` error region; Enter submits via the form; empty submit focuses the first invalid field; "Accounts are created by your workspace admin." No signup form, forgot-password link, demo credentials, or dead control.
- Document title is now `Sign in | RegDelta` on the login route, restored to `RegDelta ? Regulatory Change Workspace` on unmount.
- Replaced the old `.login` / `.login-logo` / `.brand img` CSS with token-only `.rd-brand*` and `.login-*` rules in `frontend/src/styles.css`, including 4/2/1 responsive behaviour, `min-width:0`, `overflow-wrap`, focus ring, and reduced-motion handling for the spinner.

### Reasoning
- The supplied emblem SVG could not be used as an inline vector, so a compact shield/delta path was authored from the documented "shielded-delta" description. This removes the black background, keeps the mark crisp at any size, and makes it theme-aware without changing the source asset.
- Literal `--brand-red` (`#E3141C`) on the dark surface is about 4.2:1, below AA 4.5:1. With owner approval, the wordmark uses the token `--brand-red-text` (`#FF3A43` dark / `#C50F16` light) while the emblem accent uses `--brand-red`; both are `design.md` ?2 tokens and no new colour was introduced.
- The backend contract was followed literally: no client-side account creation, recovery, or credential display. Error copy is mapped from status/network class, not from backend message text, so credential probing is not possible.

### Files Affected
- `frontend/src/components/BrandMark.tsx` (46 lines, new) ? inline vector mark and live-text wordmark.
- `frontend/src/pages/Login.tsx` (141 lines, rewritten) ? two-panel layout, form behaviour, error mapping, document title.
- `frontend/src/app/Shell.tsx` (244 lines) ? sidebar uses BrandMark.
- `frontend/src/app/routes.tsx` (188 lines) ? 404 page uses BrandMark.
- `frontend/src/styles.css` (933 lines) ? brand-mark and login layout/a11y styles, old logo styles removed.
- `product_update.md` ? this entry.

### Technical Details
- Emblem sizes from tokens: `sm` 24 px (`--space-6`), `md` 40 px (`--space-10`), `lg` 80 px (`calc(var(--space-10) * 2)`), so the login emblem exceeds the 72 px minimum. Wordmark sizes: `sm` 18 px (`--text-h3`), `md` 22 px (`--text-h2`), `lg` 28 px (`--text-h1`).
- Layout switches at `max-width: 959px`; the two panels are 448 px each at 1024/1440 px and a single 528 px / 358 px column at 640 / 390 px.
- `loginError()` maps 429 to the rate-limit message, `TypeError` to the network message, and every other failure (including 401) to "Incorrect email or password".
- Browser verification used headless Chrome DevTools Protocol against the live Vite dev server at `http://127.0.0.1:5173/#/login`; screenshots were written to `%TEMP%/opencode/brand-check-shots/login-<width>-<theme>.png`.

### Impact
- The sidebar, login page, and 404 page now show the same theme-aware brand mark instead of a black-background bitmap. Login no longer exposes any non-existent account flow and gives specific, safe error copy. Existing signed-in pages other than the sidebar logo are unchanged.

### Verification
- `npm run build`: PASS ? 707 modules transformed, built in 10.99 s. CSS 86.18 kB (gzip 13.20) vs 83.33 kB (12.75) before; main JS 400.10 kB (gzip 114.64) vs 397.71 kB (113.90); OverviewCharts chunk unchanged at 20.77 kB.
- `npm test`: PASS ? 5 files, 46 tests.
- Real browser check at 1440 / 1024 / 640 / 390 px, dark and light: two panels at 1440/1024, stacked at 640/390; emblem 80x80 px and wordmark 28 px at every width; Delta colour `rgb(255,58,67)` in dark and `rgb(197,15,22)` in light; horizontal overflow 0 px in all eight cases; three proof points and zero dead controls.
- Form behaviour check (CDP-intercepted responses): title `Sign in | RegDelta`; empty submit focuses `#login-email` and shows "Enter your email and password."; show/hide toggles `password` -> `text` -> `password`; caps-lock hint text appears; busy state disables the button, shows the spinner and sets `aria-busy="true"`; 401, 429, and network failures produce the three specified messages in the `aria-live="polite"` region; a stubbed 200 response completes the real `onIn` navigation path.
- The build script regenerated `backend/tensor_ops/content/regulatory/nist_csf_11_20_crosswalk.json` and `frontend/src/data/nistRegulatoryData.json`; both were restored to their committed byte content with a read-only `git show` plus direct file write, so they are not part of this change.

### Not Verified
- No live backend sign-in: this machine has no Docker daemon, no `backend/.venv`, and no `backend/.env`, so `POST /v1/auth/login` could not be exercised against the real service. Error and success paths were exercised with intercepted HTTP responses.
- Screenshots were generated but not visually inspected by this agent (no image-viewing capability in this session); the owner should open them or `http://127.0.0.1:5173/#/login` to confirm aesthetics.
- Physical Caps Lock key state and `prefers-reduced-motion` were not exercised as real device/OS settings; the code paths were checked via a synthetic key event and CSS media rule.
- AA contrast was satisfied by token choice and computed colours, but no automated contrast-ratio scan was run.

### Remaining Issues / Next Steps
- Confirm the shield/delta vector matches the intended brand geometry when the owner views the rendered mark; the source provided was a raster crop, so the vector is a clean redraw rather than a trace.
- Run a live sign-in against a provisioned backend when one is available.
