import React, { useState } from "react";
import { Heart, Mail, Copy, RefreshCw, Check } from "lucide-react";
import { useDirectory } from "./Directory";
import { publicLink } from "./links";

export default function Partners({ onOpen }) {
  const { member, request, people } = useDirectory();
  const { incoming, outgoing, shared } = member;
  const [busy, wait] = useState(false);
  const [notice, say] = useState("");
  const [link, showLink] = useState(false);
  const registration = publicLink("#register");
  async function run(name, args) {
    wait(true);
    say("");
    showLink(false);
    try {
      await request(name, args);
      if (!name) say("Invitations refreshed.");
    } catch (e) {
      if (e.code === "42501") {
        say("This invitation is no longer available. Refresh and try again.");
        await request().catch(() => {});
      } else
        say(
          e.code === "22023"
            ? "Enter a valid email address different from yours."
            : "Couldn’t update invitations. Check your connection and try again.",
        );
    } finally {
      wait(false);
    }
  }
  const reply = (invitation, decision) =>
    run("respond_to_invite", { invitation, decision });
  async function copy() {
    try {
      await navigator.clipboard.writeText(registration);
      say("Link copied. Send it to your partner.");
    } catch {
      showLink(true);
    }
  }
  return (
    <div className="partner-panel">
      <div className="partner-seal">
        <Heart aria-hidden="true" />
      </div>
      <h2 id="dialog-title">
        {shared ? "Your Us space is ready" : "A space for two"}
      </h2>
      {shared ? (
        <>
          <p>
            {people.map((p) => p.firstName).join(" & ")} can now plan together.
            Only items added in Us are shared.
          </p>
          <button className="primary" onClick={onOpen}>
            Open Us <Heart />
          </button>
        </>
      ) : (
        <>
          <p>
            Share goals, dates and memories with one partner. Your personal
            planner, photos and journal stay private.
          </p>
          <fieldset disabled={busy}>
            {!!incoming.length && (
              <section>
                <h3>Invitations for you</h3>
                <p>
                  Accept only if you recognise the sender. This links your two
                  accounts.
                </p>
                {incoming.map((inv) => (
                  <div key={inv.id} className="partner-request">
                    <b>{inv.name}</b>
                    <div>{inv.email}</div>
                    <div className="partner-actions">
                      <button
                        className="primary"
                        onClick={() => reply(inv.id, "accept")}
                      >
                        <Check /> Accept
                      </button>
                      <button onClick={() => reply(inv.id, "decline")}>
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </section>
            )}
            {outgoing ? (
              <section className="partner-request">
                <b>Waiting for {outgoing.email}</b>
                <p>
                  Ask them to register or sign in with this address, then open
                  Invitations. No email was sent. Expires{" "}
                  {new Date(outgoing.expires).toLocaleDateString("en-AU", {
                    day: "numeric",
                    month: "long",
                  })}
                  .
                </p>
                <div className="partner-actions">
                  <button className="primary" onClick={copy}>
                    <Copy /> Copy registration link
                  </button>
                  <button onClick={() => reply(outgoing.id, "cancel")}>
                    Cancel invitation
                  </button>
                </div>
                {link && (
                  <label>
                    Registration link
                    <input
                      value={registration}
                      readOnly
                      onFocus={(e) => e.target.select()}
                    />
                  </label>
                )}
              </section>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run("invite_partner", {
                    address: new FormData(e.currentTarget)
                      .get("address")
                      .trim(),
                  });
                }}
              >
                <label>
                  Partner’s email
                  <input
                    required
                    autoComplete="off"
                    type="email"
                    name="address"
                    maxLength={254}
                    placeholder="partner@example.com"
                  />
                </label>
                <small>
                  The invitation appears in their planner for 7 days. They’ll
                  see your first name and email. You can share the registration
                  link yourself.
                </small>
                <button className="primary">
                  <Mail /> Create invitation
                </button>
              </form>
            )}
            <button className="partner-refresh" onClick={() => run()}>
              <RefreshCw /> Refresh invitations
            </button>
          </fieldset>
          <div role="status">{busy ? "Updating…" : notice}</div>
        </>
      )}
    </div>
  );
}
