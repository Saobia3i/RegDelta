# RegDelta Product Updates

> Living phase log. Update this file at the end of every phase as required by [`product.md`](product.md). Preserve earlier entries; add new dated entries rather than replacing context.

## Current status

- **Product:** RegDelta â€” regulatory change detection, evidence-backed policy drafting, and human-approved fix tasks.
- **Current phase:** Phase 0 â€” Align scope and establish a trustworthy baseline.
- **Overall delivery status:** Planning and baseline alignment; no phase is recorded as complete yet.
- **Last updated:** 2026-11-18.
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
