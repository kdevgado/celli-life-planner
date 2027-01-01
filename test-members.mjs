// Chrome runs the actual login, Supabase JS and planner UI. Network requests
// are handled locally by simulated Auth and disposable PostgreSQL with RLS.
import { chromium } from "playwright-core";
import { build, preview } from "vite";
import { PGlite } from "@electric-sql/pglite";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { seed, email, identity } from "./test-registration-db.mjs";

const origin = "https://planner.invalid";
const config = {
  configFile: false,
  envFile: false,
  logLevel: "error",
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(origin),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
      "sb_publishable_placeholder",
    ),
  },
  build: { outDir: "review/test-members", emptyOutDir: false },
  preview: { host: "127.0.0.1", port: 0 },
};
await build(config);
const server = await preview(config);
const base = server.resolvedUrls.local[0];
const db = new PGlite();
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });
const button = (p, name) => p.getByRole("button", { name, exact: true });
const click = (p, name) => button(p, name).click();
const fill = (p, name, value) =>
  p.getByLabel(name, { exact: true }).fill(value);
const fit = async (p) =>
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
async function audit(p) {
  await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const issues = await p.evaluate(async () =>
    (await window.axe.run()).violations.map((x) => [
      x.id,
      x.nodes[0].target,
      x.nodes[0].failureSummary,
    ]),
  );
  assert.deepEqual(issues, []);
  await fit(p);
}
async function member(i, first, theme, width) {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width, height: 940 },
  });
  page.setDefaultTimeout(6800);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.routeWebSocket("wss://planner.invalid/**", () => {});
  await page.route("https://api.open-meteo.com/**", (r) => r.abort());
  const id = identity(i),
    address = email(i),
    password = randomUUID(),
    token = randomUUID();
  const replacement = randomUUID();
  async function follow(type) {
    const hash = new URLSearchParams({
      access_token: token,
      refresh_token: randomUUID(),
      token_type: "bearer",
      expires_in: "3600",
      type,
    });
    await page.goto("about:blank");
    await page.goto(base + "#" + hash);
  }
  let registrationClosed = i === 8;
  await page.route(origin + "/**", async (r) => {
    try {
      const req = r.request(),
        url = new URL(req.url()),
        path = url.pathname;
      const body = req.postDataJSON() || {};
      const json = (data) => r.fulfill({ json: data });
      if (path === "/auth/v1/signup") {
        if (registrationClosed) {
          registrationClosed = false;
          return r.fulfill({
            status: 422,
            json: { code: "signup_disabled", message: "Signups disabled" },
          });
        }
        assert.equal(body.email, address);
        assert.equal(body.password, password);
        assert.equal(url.searchParams.get("redirect_to"), base);
        assert.deepEqual(body.data, {
          first_name: first,
          last_name: "Lee",
          theme,
        });
        await db.query(
          "insert into auth.users (id,email,raw_user_meta_data) values($1,$2,$3)",
          [id, address, JSON.stringify(body.data)],
        );
        return json({ id, email: address });
      }
      if (path === "/auth/v1/token") {
        assert.equal(body.email, address);
        assert.equal(body.password, password);
        const confirmed = await db.query(
          "select email_confirmed_at from auth.users where id=$1",
          [id],
        );
        assert(confirmed.rows[0]?.email_confirmed_at);
        return json({
          access_token: token,
          refresh_token: randomUUID(),
          expires_in: 3600,
          token_type: "bearer",
          user: { id, email: address },
        });
      }
      if (path === "/auth/v1/recover") {
        assert.equal(body.email, address);
        assert.equal(url.searchParams.get("redirect_to"), base);
        return json({});
      }
      if (path === "/auth/v1/logout") return r.fulfill({ status: 204 });
      assert.equal(req.headers().authorization, "Bearer " + token);
      if (path === "/auth/v1/user") {
        if (req.method() === "PUT") assert.equal(body.password, replacement);
        return json({ id, email: address });
      }
      const result = await db.transaction(async (tx) => {
        await tx.exec("set local role authenticated");
        await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [
          id,
        ]);
        const query = async (sql, ...args) => (await tx.query(sql, args)).rows;
        if (path === "/rest/v1/members")
          return query("select name from public.members");
        if (path === "/rest/v1/planners") {
          const space = url.searchParams.get("space").slice(3);
          assert.match(space, /^(person|pair)-/);
          if (req.method() === "GET")
            return (
              await query(
                "select version,body from public.planners where space=$1",
                space,
              )
            )[0];
          return query(
            "update public.planners set version=$1,body=$2 where space=$3 and version=$4 returning version",
            body.version,
            JSON.stringify(body.body),
            space,
            url.searchParams.get("version").slice(3),
          );
        }
        const rpc = async (sql, ...args) =>
          (await query("select public." + sql + " as result", ...args))[0]
            .result;
        if (path === "/rest/v1/rpc/open_planner") return rpc("open_planner()");
        if (path === "/rest/v1/rpc/invite_partner")
          return rpc("invite_partner($1)", body.address);
        if (path === "/rest/v1/rpc/respond_to_invite")
          return rpc(
            "respond_to_invite($1,$2)",
            body.invitation,
            body.decision,
          );
        throw Error("Unexpected route " + path);
      });
      return json(result);
    } catch (e) {
      errors.push(e.message);
      return r.fulfill({
        status: 400,
        json: { message: "Unexpected test failure" },
      });
    }
  });
  await page.goto(base + (i === 9 ? "#register" : ""));
  if (i !== 9) await click(page, "Register");
  await page.getByLabel("First name").waitFor();
  await audit(page);
  await page.screenshot({
    path: "review/register-" + width + ".png",
    fullPage: true,
  });
  if (width < 690) {
    // Netlify adds a floating iframe only to the hosted page.
    const clearance = await page.evaluate(async () => {
      const badge = document.createElement("iframe");
      badge.title = "Hosting badge";
      badge.style.cssText =
        "position:fixed;right:18px;bottom:18px;width:170px;height:38px;border:0";
      document.body.append(badge);
      await document.fonts.ready;
      window.scrollTo(0, document.documentElement.scrollHeight);
      const gap =
        badge.getBoundingClientRect().top -
        document.querySelector(".login-help").getBoundingClientRect().bottom;
      badge.remove();
      window.scrollTo(0, 0);
      return gap;
    });
    assert(clearance >= 0, "Hosting badge must clear the privacy reminder");
  }
  await fill(page, "First name", first);
  await page.getByLabel(/Last name/).fill("Lee");
  if (theme === "cyan") await click(page, "Cyan & gold");
  await fill(page, "Email", address);
  await fill(page, "Password", password);
  if (i === 8) {
    await click(page, "Create account");
    await page.getByText(/Registration hasn’t opened/).waitFor();
  }
  await click(page, "Create account");
  await page.getByRole("heading", { name: "Check your inbox" }).waitFor();
  assert.equal(
    (
      await db.query(
        "select count(*) from public.planner_accounts where user_id=$1",
        [id],
      )
    ).rows[0].count,
    0,
  );
  // Simulate following a confirmation link in another browser.
  await db.query("update auth.users set email_confirmed_at=now() where id=$1", [
    id,
  ]);
  if (i === 9) await follow("signup");
  else {
    await click(page, "Back to sign in");
    await fill(page, "Email", address);
    await fill(page, "Password", password);
    await click(page, "Sign in");
    await click(page, "Sign out");
    await click(page, "Set or reset password");
    await fill(page, "Email", address);
    await click(page, "Send password link");
    await page.getByRole("heading", { name: "Check your inbox" }).waitFor();
    await follow("recovery");
    await fill(page, "New password", replacement);
    assert.equal(await button(page, first).count(), 0);
    await click(page, "Save password");
  }
  await button(page, first).waitFor();
  await page.locator(".personal." + theme).waitFor();
  assert.equal(await button(page, "Us").count(), 0);
  assert.equal(await button(page, "Print shared plan").count(), 0);
  assert.doesNotMatch(
    await page.locator("body").innerText(),
    /Eliana|Elias Valor/,
  );
  await fit(page);
  return page;
}
async function task(p, title) {
  await fill(p, "Quick task", title);
  await click(p, "Save quick task");
  await p.getByRole("button", { name: new RegExp("^" + title) }).waitFor();
}
try {
  await seed(db);
  const a = await member(8, "Mira", "blush", 1380);
  await task(a, "Mira private task");
  await click(a, "Invite partner");
  await fill(a, "Partner’s email", email(9));
  await click(a, "Create invitation");
  await button(a, "Cancel invitation").waitFor();
  await click(a, "Cancel invitation");
  await fill(a, "Partner’s email", email(9));
  await click(a, "Create invitation");
  await button(a, "Copy registration link").waitFor();
  await audit(a);
  await a.screenshot({ path: "review/invitation.png" });
  await click(a, "Close");
  const b = await member(9, "Alex", "cyan", 360);
  await task(b, "Alex private task");
  await click(b, "Invitations (1)");
  await b.getByText(email(8), { exact: true }).waitFor();
  await audit(b);
  await b.screenshot({ path: "review/accept.png" });
  await click(b, "Accept");
  await click(b, "Open Us");
  await b.getByText("Our day", { exact: true }).first().waitFor();
  assert.doesNotMatch(await b.locator("body").innerText(), /private task/);
  await task(b, "Our first date");
  await a.evaluate(() => window.dispatchEvent(new Event("focus")));
  await click(a, "Us");
  await a.getByRole("button", { name: /^Our first date/ }).waitFor();
  await click(a, "Goals");
  await click(a, "Add a goal");
  await fill(a, "Title", "Train together");
  await a
    .getByRole("combobox", { name: "Owner", exact: true })
    .selectOption({ label: "Alex" });
  await fill(a, "Action 1", "Meet at the park");
  await click(a, "Save");
  await a.getByText("Train together", { exact: true }).first().waitFor();
  await click(a, "Print / Export");
  const paper = await a.locator(".paper").innerText();
  assert.match(paper, /Mira Lee & Alex Lee/);
  assert.match(paper, /Train together/);
  assert.doesNotMatch(paper, /Eliana|Elias|private task/);
  await b.reload();
  await b.getByText("Alex private task", { exact: true }).waitFor();
  await click(b, "Us");
  await b.getByRole("button", { name: /^Our first date/ }).waitFor();
  await b.setViewportSize({ width: 1200, height: 900 });
  await click(b, "Goals");
  await b.getByText("Train together", { exact: true }).first().waitFor();
  await click(b, "Alex");
  await click(b, "Print / Export");
  const personal = await b.locator(".paper").innerText();
  assert.match(personal, /Alex private task/);
  assert.doesNotMatch(
    personal,
    /Mira|Eliana|Elias|Train together|Our first date/,
  );
  // Identical names must still produce distinct ownership choices and fields.
  await db.query(
    "update public.planner_accounts set first_name='Alex' where user_id=$1",
    [identity(8)],
  );
  await b.reload();
  await click(b, "Us");
  await click(b, "Goals");
  await click(b, "Edit goal");
  const owner = b.getByRole("combobox", { name: "Owner", exact: true });
  assert.equal(await owner.inputValue(), "person-2");
  assert.deepEqual(await owner.locator("option").allTextContents(), [
    "Together",
    "Alex (1)",
    "Alex (2)",
  ]);
  await click(b, "Close");
  await click(b, "Check-in");
  await click(b, "Write");
  await fill(b, "Alex (1)’s next action", "Organise tickets");
  await fill(b, "Alex (2)’s next action", "Book a table");
  await click(b, "Save");
  await b.getByText("Book a table", { exact: true }).waitFor();
  await a.reload();
  await click(a, "Us");
  await click(a, "Check-in");
  await a.getByText("Organise tickets", { exact: true }).waitFor();
  await a.getByText("Book a table", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Two separate browsers registered, paired, persisted private and shared tasks, assigned a goal, and printed isolated plans. Auth and delivery simulated locally.",
  );
} catch (e) {
  console.error(
    e.message.slice(0, 850),
    e.stack?.slice(-350),
    errors.slice(0, 3),
  );
  for (const c of browser.contexts())
    for (const p of c.pages())
      console.error((await p.locator("body").innerText()).slice(0, 290));
  process.exitCode = 1;
} finally {
  await browser.close();
  await db.close();
  await server.close();
}
