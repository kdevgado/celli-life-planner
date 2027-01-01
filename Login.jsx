import React, { useRef, useState } from "react";
import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole } from "lucide-react";
import { connect } from "./data";
import "./login.css";
import { publicLink } from "./links";

export default function Login({ db, msg, status }) {
  const [mode, choose] = useState(() =>
    window.location.hash === "#setup"
      ? "setup"
      : window.location.hash === "#register"
        ? "register"
        : "sign-in",
  );
  const invited = mode === "setup",
    registering = mode === "register",
    sent = mode === "sent";
  const [theme, setTheme] = useState("blush");
  function page(next) {
    choose(next);
    reveal(false);
    status("");
    window.history.replaceState(
      null,
      "",
      window.location.pathname +
        window.location.search +
        (next === "register" ? "#register" : ""),
    );
  }
  const [busy, wait] = useState(false);
  const [visible, reveal] = useState(false);
  const [verified, mark] = useState(false);
  const setup = useRef(null);
  async function forget() {
    const account = setup.current;
    setup.current = null;
    mark(false);
    if (account) await account.auth.signOut({ scope: "local" }).catch(() => {});
  }
  async function submit(e) {
    e.preventDefault();
    const { email, password, code, first, last } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    wait(true);
    try {
      if (registering) {
        if (!first.trim()) {
          status("Enter your first name.");
          return;
        }
        status("Creating your account…");
        const { error } = await db.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: publicLink(),
            data: { first_name: first.trim(), last_name: last.trim(), theme },
          },
        });
        if (error) {
          if (
            error.code === "signup_disabled" ||
            /signups? (are )?disabled/i.test(error.message)
          )
            status(
              "Registration hasn’t opened yet. Existing members can still sign in.",
            );
          else if (error.status === 429)
            status(
              "Too many requests. Wait a few minutes before trying again.",
            );
          else if (error.code === "weak_password")
            status("Choose a stronger password with at least 12 characters.");
          else if (
            error.code === "email_address_invalid" ||
            error.status >= 500
          )
            status(
              "We couldn’t send the confirmation link. Check your email address or contact the planner owner.",
            );
          else if (
            !["user_already_exists", "email_exists"].includes(error.code)
          )
            status(
              "We couldn’t register this account. Check your details and try again.",
            );
          else page("sent");
          return;
        }
        page("sent");
        return;
      }
      if (invited) {
        if (!verified) {
          status("Checking your setup code…");
          // Keep the invitation session separate from normal sign-in. A password
          // must be saved before the app opens the planner.
          const client = await connect({ temporary: true });
          const { data, error } = await client.auth.verifyOtp({
            email: email.trim(),
            token: code.trim(),
            type: "invite",
          });
          if (error || !data.session) {
            status(
              "Check the email and setup code. If it expired, request a new code from your planner administrator.",
            );
            return;
          }
          setup.current = client;
          mark(true);
        }
        status("Setting your password…");
        const { error } = await setup.current.auth.updateUser({ password });
        if (error) {
          status(error.message);
          return;
        }
        await forget();
        page("sign-in");
        reveal(false);
      }
      status("Signing in…");
      const { error } = await db.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) status(error.message);
    } catch {
      status(
        "Couldn’t reach the sign-in service. Check your connection and try again.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <main className="account-screen">
      <section className="login-card">
        <div className="login-mark">
          <Leaf /> Our Life <span>2027</span>
        </div>
        <h1>
          {sent
            ? "Check your inbox"
            : registering
              ? "Start your planner"
              : invited
                ? "Set your password"
                : "Welcome back"}
        </h1>
        <p>
          {sent
            ? "For a new account, follow the confirmation link in your email. Already registered? Sign in with your existing password."
            : registering
              ? "Create your own private planner. You can invite a partner whenever you’re ready."
              : invited
                ? "Use the private setup code for your email. Choose a password only you know."
                : "Sign in to your personal planner."}
        </p>
        {sent ? (
          <button className="primary" onClick={() => page("sign-in")}>
            Back to sign in <ArrowRight />
          </button>
        ) : (
          <form onSubmit={submit}>
            <fieldset disabled={!db || busy}>
              {registering && (
                <>
                  <div className="login-names">
                    <label>
                      First name
                      <input
                        required
                        autoComplete="given-name"
                        maxLength={32}
                        name="first"
                      />
                    </label>
                    <label>
                      <span>
                        Last name <small>(optional)</small>
                      </span>
                      <input
                        autoComplete="family-name"
                        maxLength={40}
                        name="last"
                      />
                    </label>
                  </div>
                  <div
                    role="group"
                    aria-label="Planner palette"
                    className="palettes"
                  >
                    {["blush", "cyan"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={t === theme}
                        onClick={() => setTheme(t)}
                      >
                        <span className={"swatch " + t} aria-hidden="true" />
                        {t === "blush" ? "Blush" : "Cyan"} &amp; gold
                      </button>
                    ))}
                  </div>
                </>
              )}
              <label>
                Email
                <input
                  autoComplete="username"
                  required
                  type="email"
                  name="email"
                  readOnly={verified}
                />
              </label>
              {invited && !verified && (
                <label>
                  Setup code
                  <input
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    name="code"
                    required
                    pattern="[0-9]{6,10}"
                    maxLength={10}
                  />
                </label>
              )}
              <label htmlFor="planner-password">
                {invited ? "New password" : "Password"}
              </label>
              <div className="password-field">
                <input
                  id="planner-password"
                  key={mode}
                  autoComplete={
                    invited || registering ? "new-password" : "current-password"
                  }
                  required
                  type={visible ? "text" : "password"}
                  name="password"
                  minLength={invited || registering ? 12 : undefined}
                />
                <button
                  type="button"
                  onClick={() => reveal(!visible)}
                  aria-label={visible ? "Hide password" : "Show password"}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {(invited || registering) && (
                <small>Use at least 12 characters.</small>
              )}
              <button className="primary">
                {registering
                  ? "Create account"
                  : invited
                    ? "Set password and sign in"
                    : "Sign in"}
                <ArrowRight />
              </button>
            </fieldset>
            <div role="status">{msg}</div>
            <button
              disabled={!db || busy}
              type="button"
              onClick={async () => {
                await forget();
                reveal(false);
                page(mode === "sign-in" ? "register" : "sign-in");
              }}
            >
              {invited || registering ? "Back to sign in" : "Register"}
            </button>
            {db && msg.startsWith("Account unavailable") && (
              <button type="button" onClick={() => db.auth.signOut()}>
                Sign out
              </button>
            )}
          </form>
        )}
        <small className="login-help">
          <LockKeyhole />
          Only items you add in Us are shared.
        </small>
      </section>
    </main>
  );
}
