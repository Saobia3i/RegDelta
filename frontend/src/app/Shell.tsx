import { useState, type ReactNode } from "react";
import { getTheme, hasToken, setTheme, setToken } from "../api";
import {
  Badge,
  Banner,
  Button,
  ChevronDownIcon,
  MoonIcon,
  Select,
  SunIcon,
} from "../components";
import { go, useRoute, type Me } from "../ui";
import { useRegulatoryWorkspace } from "./RegulatoryWorkspaceContext";

interface NavItem {
  path: string;
  label: string;
}

const STAFF_PRIMARY_NAV: NavItem[] = [
  { path: "", label: "Overview" },
  { path: "regulatory", label: "Regulatory changes" },
  { path: "review", label: "Review" },
  { path: "actions", label: "Action plan" },
  { path: "evaluation", label: "Evaluation" },
  { path: "settings", label: "Settings and members" },
];

const STAFF_LEGACY_NAV: NavItem[] = [
  { path: "console", label: "Delivery dashboard" },
  { path: "queue", label: "Review queue (evidence)" },
  { path: "engagements", label: "Engagements" },
  { path: "snapshots", label: "Readiness snapshots" },
  { path: "library", label: "Control library" },
];

const ROUTE_TITLES: Record<string, string> = {
  "": "Overview",
  regulatory: "Regulatory changes",
  review: "Review",
  actions: "Action plan",
  evaluation: "Evaluation",
  settings: "Settings and members",
  console: "Delivery dashboard (legacy)",
  queue: "Review queue (legacy)",
  engagements: "Engagements (legacy)",
  evidence: "Evidence (legacy)",
  snapshots: "Readiness snapshots (legacy)",
  questionnaires: "Questionnaires (legacy)",
  library: "Control library (legacy)",
  report: "Executive report (legacy)",
  design: "Design system (dev)",
};

function isAuditorOnly(me: Me): boolean {
  if (me.is_staff || me.memberships.length === 0) return false;
  return me.memberships.every((m) => m.role === "auditor");
}

function ThemeToggle() {
  const initial =
    getTheme() ||
    (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const [theme, setThemeState] = useState<"dark" | "light">(initial);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setThemeState(next);
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      icon={theme === "dark" ? <SunIcon size={16} /> : <MoonIcon size={16} />}
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? "Light" : "Dark"}
    </Button>
  );
}

export function Shell({ me, children }: { me: Me; children: ReactNode }) {
  const route = useRoute();
  const sec = route[0] || "";
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { workspaces, workspaceId, setWorkspaceId, providerCatalog } =
    useRegulatoryWorkspace();

  const staff = me.is_staff;
  const auditorOnly = isAuditorOnly(me);
  const roles = [...new Set(me.memberships.map((m) => m.role))];

  const primaryNav: NavItem[] = staff
    ? STAFF_PRIMARY_NAV
    : auditorOnly
      ? [
          { path: "", label: "Overview (read-only)" },
          { path: "actions", label: "Action plan (read-only)" },
          { path: "engagements", label: "Engagements (read-only)" },
        ]
      : [
          { path: "", label: "Overview" },
          { path: "actions", label: "Action plan" },
          { path: "engagements", label: "My compliance program" },
        ];

  const legacyActive = STAFF_LEGACY_NAV.some((item) => item.path === sec);
  const activeProvider = providerCatalog?.active_provider || null;
  const activeModel = providerCatalog?.active_model || null;
  const isMockProvider = activeProvider === "mock";

  const breadcrumbLabel = ROUTE_TITLES[sec] || "Not found";

  return (
    <div className="shell">
      <a href="#main-content" className="rd-skip-link">
        Skip to content
      </a>

      <aside className={`side ${mobileNavOpen ? "side--open" : ""}`} aria-label="Primary navigation">
        <div className="rd-side-head">
          <a className="brand" href="#/" aria-label="RegDelta home">
            <img src="/regdelta-emblem.svg" alt="" />
            <span>
              Reg<span>Delta</span>
            </span>
          </a>
          <Button
            size="sm"
            variant="ghost"
            className="rd-mobile-nav-btn"
            aria-expanded={mobileNavOpen}
            aria-controls="rd-primary-nav"
            onClick={() => setMobileNavOpen((v) => !v)}
          >
            Menu
          </Button>
        </div>

        <nav id="rd-primary-nav" className="nav">
          {primaryNav.map((item) => (
            <a
              key={item.path}
              href={`#/${item.path}`}
              className={sec === item.path ? "active" : ""}
              aria-current={sec === item.path ? "page" : undefined}
              onClick={() => setMobileNavOpen(false)}
            >
              <span>{item.label}</span>
            </a>
          ))}

          {staff && (
            <details className="rd-legacy-group" open={legacyActive || undefined}>
              <summary className="rd-legacy-summary">
                <span>Console modules</span>
                <span className="rd-legacy-tag">Legacy</span>
                <ChevronDownIcon size={16} />
              </summary>
              <div className="rd-legacy-links">
                {STAFF_LEGACY_NAV.map((item) => (
                  <a
                    key={item.path}
                    href={`#/${item.path}`}
                    className={sec === item.path ? "active" : ""}
                    aria-current={sec === item.path ? "page" : undefined}
                    onClick={() => setMobileNavOpen(false)}
                  >
                    <span>{item.label}</span>
                  </a>
                ))}
              </div>
            </details>
          )}
        </nav>

        <div className="who">
          <b>{me.name}</b>
          <span>{me.email}</span>
          <div className="muted" style={{ marginTop: 2 }}>
            {staff
              ? me.expert_title || "RegDelta staff"
              : roles.length
                ? roles.join(", ").replace(/_/g, " ")
                : "Workspace user"}
          </div>
        </div>
      </aside>

      <div className="rd-main-col">
        <header className="rd-topbar">
          <div className="rd-topbar__left">
            {workspaces.length > 0 ? (
              <div className="rd-topbar__ws">
                <label htmlFor="rd-global-workspace" className="rd-topbar__label">
                  Client workspace
                </label>
                <Select
                  id="rd-global-workspace"
                  value={workspaceId}
                  onChange={(e) => setWorkspaceId(e.target.value)}
                  className="rd-topbar__select"
                >
                  {workspaces.map((ws) => (
                    <option key={ws.tenant_id} value={ws.tenant_id}>
                      {ws.tenant_name}
                    </option>
                  ))}
                </Select>
              </div>
            ) : (
              <span className="rd-topbar__label">
                Client workspace: No ai.run access
              </span>
            )}

            <div className="rd-topbar__provider" aria-live="polite">
              <span className="rd-topbar__label">Provider:</span>
              <span className="mono">
                {activeProvider ? `${activeProvider}${activeModel ? ` · ${activeModel}` : ""}` : "Not connected"}
              </span>
              {isMockProvider && <Badge kind="MOCK" />}
            </div>
          </div>

          <div className="rd-topbar__right">
            <ThemeToggle />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setToken(null);
                go("/login");
              }}
            >
              Sign out
            </Button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="main">
          {import.meta.env.DEV && !hasToken() && (
            <div style={{ marginBottom: "var(--space-4)" }}>
              <Banner tone="warning">
                Local development session. Not signed in to the API.
              </Banner>
            </div>
          )}

          <nav className="rd-breadcrumbs" aria-label="Breadcrumb">
            <a href="#/">RegDelta</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{breadcrumbLabel}</span>
            {route[1] && (
              <>
                <span aria-hidden="true">/</span>
                <span className="mono">{route[1]}</span>
              </>
            )}
          </nav>

          {children}
        </main>
      </div>
    </div>
  );
}
