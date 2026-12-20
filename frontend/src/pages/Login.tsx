import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, ApiError, setToken } from "../api";
import BrandMark from "../components/BrandMark";

const DEFAULT_TITLE = "RegDelta — Regulatory Change Workspace";
const SIGN_IN_TITLE = "Sign in | RegDelta";

function loginError(error: unknown): string {
  if (error instanceof ApiError && error.status === 429) {
    return "Too many sign-in attempts. Please try again shortly.";
  }
  if (error instanceof TypeError) {
    return "Unable to reach the sign-in service. Check your connection and try again.";
  }
  // The backend does not disclose which credential was wrong.
  return "Incorrect email or password";
}

export default function Login({ onIn }: { onIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = SIGN_IN_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErr(null);
    const invalid = !email.trim()
      ? emailRef
      : !password
        ? passwordRef
        : null;
    if (invalid) {
      invalid.current?.focus();
      setErr("Enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const r = await api.post<{ access_token: string }>("/v1/auth/login", {
        email: email.trim(),
        password,
      });
      setToken(r.access_token);
      onIn();
    } catch (e) {
      setErr(loginError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-brand" aria-label="About RegDelta">
        <BrandMark size="lg" />
        <p className="login-tagline">
          When a regulation changes, know exactly what to update.
        </p>
        <ul className="login-proofs">
          <li>Every claim carries an exact quote</li>
          <li>A person approves every draft</li>
          <li>English and Bangla summaries</li>
        </ul>
        <p className="login-demo">Demo environment. Sample data only.</p>
      </section>

      <section className="login-form-wrap">
        <form
          className="login-card card"
          onSubmit={submit}
          noValidate
          aria-busy={busy}
        >
          <h1>Sign in</h1>
          <div className="login-fields">
            <label className="f" htmlFor="login-email">
              <span>Email</span>
              <input
                id="login-email"
                ref={emailRef}
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
              />
            </label>
            <label className="f" htmlFor="login-password">
              <span>Password</span>
              <input
                id="login-password"
                ref={passwordRef}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                onBlur={() => setCapsLock(false)}
                disabled={busy}
              />
            </label>
            <div className="login-password-tools">
              {capsLock ? (
                <span className="login-hint">Caps Lock is on</span>
              ) : (
                <span />
              )}
              <button
                type="button"
                className="login-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                disabled={busy}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <p className="login-error" aria-live="polite">
            {err}
          </p>
          <button className="btn primary login-submit" type="submit" disabled={busy}>
            {busy ? <span className="login-spinner" aria-hidden="true" /> : null}
            <span>Sign in</span>
          </button>
          <p className="login-note">
            Accounts are created by your workspace admin.
          </p>
        </form>
      </section>
    </main>
  );
}
