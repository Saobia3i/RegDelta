import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { api, getTheme, hasToken } from "./api";
import { MeCtx, Skeleton, ToastHost, go, useRoute, type Me } from "./ui";
import Login from "./pages/Login";
import { ErrorBoundary } from "./app/ErrorBoundary";
import { RegulatoryWorkspaceProvider } from "./app/RegulatoryWorkspaceContext";
import { RegulatoryProvider } from "./features/regulatory/state/RegulatoryProvider";
import { Shell } from "./app/Shell";
import { Routes } from "./app/routes";

const saved = getTheme();
if (saved) document.documentElement.dataset.theme = saved;

const RETURN_KEY = "RegDelta_return_to";

function App() {
  const r = useRoute();
  const [me, setMe] = useState<Me | null>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!hasToken()) {
      setMe(null);
      return;
    }
    api
      .get<Me>("/v1/me")
      .then(setMe)
      .catch(() => setMe(null));
  }, [n, r[0] === "login"]);

  useEffect(() => {
    if (!import.meta.env.DEV && !hasToken() && r[0] !== "login") {
      try {
        sessionStorage.setItem(RETURN_KEY, location.hash || "#/");
      } catch {
        // ignore
      }
      go("/login");
    }
  }, [r]);

  if (import.meta.env.DEV && r[0] !== "login" && !hasToken()) {
    const localMe: Me = {
      id: "local-regdelta-reviewer",
      email: "reviewer@localhost",
      name: "Local reviewer",
      is_staff: true,
      can_sign: false,
      expert_title: "Local development session",
      mfa: false,
      memberships: [],
    };
    return (
      <MeCtx.Provider value={localMe}>
        <RegulatoryWorkspaceProvider me={localMe}>
          <RegulatoryProvider>
            <Shell me={localMe}>
              <ErrorBoundary resetKey={r.join("/")}>
                <Routes me={localMe} />
              </ErrorBoundary>
            </Shell>
          </RegulatoryProvider>
        </RegulatoryWorkspaceProvider>
      </MeCtx.Provider>
    );
  }

  if (r[0] === "login" || !hasToken()) {
    return (
      <Login
        onIn={() => {
          setN((x) => x + 1);
          let target = "#/";
          try {
            const savedTarget = sessionStorage.getItem(RETURN_KEY);
            if (savedTarget && !savedTarget.startsWith("#/login")) {
              target = savedTarget;
            }
            sessionStorage.removeItem(RETURN_KEY);
          } catch {
            // ignore
          }
          go(target);
        }}
      />
    );
  }

  if (!me) {
    return (
      <div style={{ padding: "var(--space-10)", maxWidth: 560, margin: "0 auto" }} aria-busy="true">
        <Skeleton lines={4} />
      </div>
    );
  }

  return (
    <MeCtx.Provider value={me}>
      <RegulatoryWorkspaceProvider me={me}>
        <RegulatoryProvider>
          <Shell me={me}>
            <ErrorBoundary resetKey={r.join("/")}>
              <Routes me={me} />
            </ErrorBoundary>
          </Shell>
        </RegulatoryProvider>
      </RegulatoryWorkspaceProvider>
    </MeCtx.Provider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ToastHost>
      <App />
    </ToastHost>
  </StrictMode>
);
