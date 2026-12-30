import React, { useRef, useState } from "react";
import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole } from "lucide-react";
import { connect } from "./data";
import "./login.css";

export default function Login({ db, msg, status }) {
  const [invited, choose] = useState(false);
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
    const { email, password, code } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    wait(true);
    try {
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
        choose(false);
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
        <h1>{invited ? "Set your password" : "Welcome back"}</h1>
        <p>
          {invited
            ? "Use the private setup code for your email. Choose a password only you know."
            : "Sign in to your personal planner and your shared space."}
        </p>
        <form onSubmit={submit}>
          <fieldset disabled={!db || busy}>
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
                key={String(invited)}
                autoComplete={invited ? "new-password" : "current-password"}
                required
                type={visible ? "text" : "password"}
                name="password"
                minLength={invited ? 12 : undefined}
              />
              <button
                type="button"
                onClick={() => reveal(!visible)}
                aria-label={visible ? "Hide password" : "Show password"}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {invited && <small>Use at least 12 characters.</small>}
            <button className="primary">
              {invited ? "Set password and sign in" : "Sign in"}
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
              choose(!invited);
              status("");
            }}
          >
            {invited ? "Back to sign in" : "Use a setup code"}
          </button>
          {db && msg.startsWith("Account not linked") && (
            <button type="button" onClick={() => db.auth.signOut()}>
              Sign out
            </button>
          )}
        </form>
        <small className="login-help">
          <LockKeyhole />
          Only linked accounts can open this planner.
        </small>
      </section>
    </main>
  );
}
