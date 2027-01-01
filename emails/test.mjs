import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { applyEmailSettings, projectRef } from "./setup.mjs";
import { emails, senderName, emailSettings } from "./templates.mjs";

const ref = "x".repeat(20);
const local = { VITE_SUPABASE_URL: "https://" + ref + ".supabase.co" };
const linked = { PLANNER_REF: ref, PLANNER_PHASE: "linked" };
assert.equal(projectRef(local, linked), ref);
assert.throws(() => projectRef(local, { ...linked, PLANNER_REF: "another" }));
assert.throws(() =>
  projectRef(local, { ...linked, PLANNER_PHASE: "checking" }),
);

const allowed = [
  "mailer_subjects_confirmation",
  "mailer_subjects_recovery",
  "mailer_templates_confirmation_content",
  "mailer_templates_recovery_content",
  "smtp_sender_name",
];
const current = {
  smtp_sender_name: "Previous sender",
  smtp_admin_email: "sender@example.test",
  smtp_host: "smtp.example.test",
  smtp_pass: "PRIVATE",
  disable_signup: false,
  mailer_templates_invite_content: "Unchanged",
};
let changes = 0,
  backup;
const api = async (path, method = "GET", patch) => {
  assert.equal(path, "projects/" + ref + "/config/auth");
  if (method === "PATCH") {
    changes++;
    assert.deepEqual(Object.keys(patch).sort(), allowed);
    Object.assign(current, patch);
  } else assert.equal(method, "GET");
  return { ...current };
};
assert(
  await applyEmailSettings(api, ref, (previous) => {
    backup = previous;
  }),
);
assert.equal(backup.smtp_sender_name, "Previous sender");
assert.deepEqual(Object.keys(backup).sort(), allowed);
assert.equal(current.smtp_sender_name, senderName);
assert.equal(current.smtp_pass, "PRIVATE");
assert.equal(current.mailer_templates_invite_content, "Unchanged");
assert.equal(current.disable_signup, false);
assert.equal(await applyEmailSettings(api, ref, () => assert.fail()), false);
assert.equal(changes, 1);
await assert.rejects(
  applyEmailSettings(
    async () => ({}),
    ref,
    () => {},
  ),
  /verified/,
);

const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(5500);
  const network = [];
  p.on("request", (request) => {
    if (request.url().startsWith("http")) network.push(request.url());
  });
  await p.route("https://**", (r) => r.abort());
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (s) => {
          window.copied = s;
        },
      },
    }),
  );
  const guide = pathToFileURL("review/planner-emails.html").href;
  await p.goto(guide);
  const copy = async (key) => {
    await p.locator('[data-copy="' + key + '"]').click();
    return p.evaluate(() => window.copied);
  };
  assert.equal(await copy("sender"), senderName);
  for (const mail of emails) {
    assert.equal(await copy(mail.id + "-subject"), mail.subject);
    assert.equal(await copy(mail.id + "-html"), mail.html);
    assert.equal(
      mail.html,
      readFileSync("review/" + mail.id + ".html", "utf8"),
    );
    assert.equal((mail.html.match(/{{ .ConfirmationURL }}/g) ?? []).length, 1);
    assert.doesNotMatch(
      mail.html,
      /<script|<img|<iframe|{{ .Token|{{ .Data|https?:|@gmail|sb_publishable/i,
    );
  }
  assert.doesNotMatch(
    await p.content(),
    /sb_publishable_|sb_secret_|@gmail|smtp_pass/i,
  );
  for (const width of [320, 390, 960, 1360]) {
    await p.setViewportSize({ width, height: 1440 });
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    for (const f of p.frames().slice(1)) {
      await f.locator("h1").waitFor();
      assert(
        await f.evaluate(
          () =>
            document.body.scrollHeight <= innerHeight &&
            document.body.scrollWidth <= innerWidth,
        ),
        "Preview must fit at " + width,
      );
    }
  }
  await p.waitForTimeout(350);
  await p.screenshot({ path: "review/planner-emails.png", fullPage: true });
  for (const mail of emails) {
    const template =
      emailSettings()["mailer_templates_" + mail.id + "_content"];
    const action =
      "https://example.test/verify?type=" + mail.id + "&token=example";
    await p.setContent(
      template.replace("{{ .ConfirmationURL }}", action.replace("&", "&amp;")),
    );
    const link = p.getByRole("link");
    assert.equal(await link.count(), 1);
    assert.equal(await link.getAttribute("href"), action);
    for (const width of [320, 390, 650]) {
      await p.setViewportSize({ width, height: 650 });
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      assert((await link.boundingBox()).height >= 44);
      if (width === 650) {
        await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
        const issues = await p.evaluate(async () =>
          (await window.axe.run()).violations
            .filter((v) => ["critical", "serious"].includes(v.impact))
            .map((v) => v.id),
        );
        assert.deepEqual(issues, []);
      }
      if (width !== 320)
        await p.screenshot({
          path: "review/" + mail.id + "-" + width + ".png",
          fullPage: true,
        });
    }
    await p.evaluate(() => {
      for (const el of document.querySelectorAll("style")) el.remove();
      document.querySelector(".sky").style.backgroundImage = "none";
    });
    await p.setViewportSize({ width: 320, height: 680 });
    assert(await link.isVisible());
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  assert.deepEqual(network, []);
  console.log(
    "Email previews, exact copy actions, secure link substitution, mobile layouts, accessibility, and five-field update simulation passed. No live changes or mail.",
  );
} finally {
  await browser.close();
}
