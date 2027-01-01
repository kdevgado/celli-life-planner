// Run the real UI, Supabase client and Capacitor bridge with local test doubles
// for the network and native responses. This uses no project or device data.
import { chromium } from "playwright-core";
import { build, preview } from "vite";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { eliana, elias } from "./people.js";

const testOrigin = "https://planner.invalid";
const config = {
  configFile: false,
  envFile: false,
  logLevel: "error",
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(testOrigin),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
      "sb_publishable_placeholder",
    ),
  },
  build: { outDir: "review/phone-test", emptyOutDir: false },
  preview: { host: "127.0.0.1", port: 0 },
};
await build(config);
const server = await preview(config);
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  for (const [user, platform, provider, other] of [
    [eliana, "ios", "Apple Health", elias],
    [elias, "android", "Health Connect", eliana],
  ]) {
    const id = randomUUID();
    const p = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(5500);
    await p.addInitScript((os) => {
      if (os === "ios") window.webkit = { messageHandlers: { bridge: {} } };
      else window.androidBridge = {};
      window.testCount = 1620;
      window.requests = [];
      window.Capacitor = {
        PluginHeaders: [
          {
            name: "Health",
            methods: [
              "isAvailable",
              "requestAuthorization",
              "checkAuthorization",
              "queryAggregated",
            ].map((name) => ({ name, rtype: "promise" })),
          },
        ],
        async nativePromise(plugin, cmd, args) {
          window.requests.push({ plugin, cmd, args });
          if (cmd === "isAvailable") return { available: true };
          if (cmd === "queryAggregated")
            return { samples: [{ value: window.testCount }] };
          return { readAuthorized: ["steps"] };
        },
      };
    }, platform);
    const planner = () => ({
      version: 0,
      body: {
        tasks: [],
        days: {},
        events: [],
        photos: [],
        plan: {},
        notes: {},
        goals: [],
      },
    });
    const rows = { [user.id]: planner(), Us: planner() };
    await p.route("https://api.open-meteo.com/**", (r) => r.abort());
    await p.route(testOrigin + "/**", (r) => {
      const req = r.request();
      const url = new URL(req.url());
      const json = (data) => r.fulfill({ json: data });
      if (url.pathname === "/auth/v1/verify") {
        const { email, token, type } = req.postDataJSON();
        if (
          email !== "person@example.test" ||
          type !== "invite" ||
          token !== "12345678"
        )
          return r.fulfill({ status: 400, json: { error: "invalid code" } });
        return json({
          access_token: "setup-only",
          refresh_token: "setup-refresh",
          token_type: "bearer",
          expires_in: 3600,
          user: { id, email },
        });
      }
      if (url.pathname === "/auth/v1/user" && req.method() === "PUT") {
        assert.equal(req.headers()["authorization"], "Bearer setup-only");
        assert(req.postDataJSON().password.length >= 12);
        return json({ id, email: "person@example.test" });
      }
      if (url.pathname === "/auth/v1/token")
        return json({
          access_token: "test-session",
          refresh_token: "test-refresh",
          token_type: "bearer",
          expires_in: 3600,
          user: { id, email: "person@example.test" },
        });
      if (url.pathname === "/auth/v1/logout") return r.fulfill({ status: 204 });
      if (
        url.pathname === "/rest/v1/members" &&
        url.searchParams.get("id") === "eq." + id
      )
        return json({ name: user.id });
      if (url.pathname === "/rest/v1/planners") {
        const key = url.searchParams.get("space").slice(3);
        if (Object.hasOwn(rows, key)) {
          if (req.method() === "GET") return json(rows[key]);
          if (req.method() === "PATCH") {
            if (url.searchParams.get("version") !== "eq." + rows[key].version)
              return json([]);
            rows[key] = req.postDataJSON();
            return json([{ version: rows[key].version }]);
          }
        }
      }
      errors.push(req.method() + " " + url.pathname);
      return r.fulfill({ status: 403 });
    });
    const subscriptions = new Map();
    await p.routeWebSocket("wss://planner.invalid/**", (socket) => {
      socket.onMessage((raw) => {
        const packet = JSON.parse(raw.toString());
        const [join, ref, topic, event, payload] = packet;
        function push(type, data) {
          socket.send(JSON.stringify([join, ref, topic, type, data]));
        }
        const changes =
          payload.config?.postgres_changes?.map((binding) => ({
            ...binding,
            id: 1,
          })) || [];
        if (event === "phx_join") {
          for (const ch of changes)
            subscriptions.set(ch.filter, () =>
              push("postgres_changes", {
                ids: [1],
                data: {
                  schema: "public",
                  table: "planners",
                  type: "UPDATE",
                  columns: [],
                  record: {},
                  old_record: {},
                },
              }),
            );
        }
        if (event === "phx_leave")
          for (const [filter] of subscriptions)
            if (
              topic.startsWith(
                "realtime:planner:" + filter.split("eq.")[1] + ":",
              )
            )
              subscriptions.delete(filter);
        if (ref)
          push("phx_reply", {
            status: "ok",
            response: { postgres_changes: changes },
          });
        if (event === "phx_join")
          push("system", {
            extension: "postgres_changes",
            status: "ok",
            message: "Subscribed to PostgreSQL",
          });
      });
    });
    const button = (name) => p.getByRole("button", { name, exact: true });
    await p.goto(server.resolvedUrls.local[0]);
    await p.getByLabel("Email", { exact: true }).waitFor();
    if (platform === "ios") {
      await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      const issues = await p.evaluate(async () =>
        (await window.axe.run()).violations.map((x) => [
          x.id,
          x.nodes[0].target,
          x.nodes[0].failureSummary,
        ]),
      );
      assert.deepEqual(issues, []);
      await p.screenshot({ path: "review/sign-in.png", fullPage: true });
      await p.setViewportSize({ width: 320, height: 810 });
      await button("Register").click();
      await p.screenshot({ path: "review/registration.png", fullPage: true });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await button("Back to sign in").click();
      await p.setViewportSize({ width: 1440, height: 960 });
    }
    await p.getByLabel("Email", { exact: true }).fill("person@example.test");
    if (platform === "ios") {
      await p.goto(server.resolvedUrls.local[0] + "#setup");
      await p.reload();
      await p.getByLabel("Email", { exact: true }).fill("person@example.test");
      await p.getByLabel("Setup code", { exact: true }).fill("00000000");
      await p.getByLabel("New password", { exact: true }).fill(randomUUID());
      await button("Set password and sign in").click();
      await p.getByText(/Check the email/).waitFor();
      await p.getByLabel("Setup code", { exact: true }).fill("12345678");
      await button("Set password and sign in").click();
    } else {
      await p.getByLabel("Password", { exact: true }).fill(randomUUID());
      await button("Sign in").click();
    }
    await button("Connect " + provider).waitFor();
    assert.equal(await button(other.firstName).count(), 0);
    assert.deepEqual(await p.evaluate(() => window.requests), []);
    await p.getByText("Live sync", { exact: true }).waitFor();
    await button("Customize").click();
    await button("Move Steps up").click();
    await button("Save layout").click();
    await button("Customize").waitFor();
    assert.equal(rows[user.id].body.overview.order[5], "steps");
    assert.equal(rows.Us.body.overview, undefined);
    await button("Edit Gratitude, 0 / 5").click();
    await p.getByLabel("Gratitude 1", { exact: true }).fill("Private moment");
    await button("Save").click();
    await button("Edit Gratitude, 1 / 5").waitFor();
    await button("Connect " + provider).click();
    await p.getByText("1,620", { exact: true }).waitFor();
    const requests = await p.evaluate(() => window.requests);
    assert.deepEqual(
      requests.find((x) => x.cmd === "requestAuthorization").args,
      { read: ["steps"], write: [] },
    );
    assert(requests.every((x) => x.plugin === "Health"));
    assert.equal(Object.values(rows[user.id].body.steps)[0].source, provider);
    await p.evaluate(() => {
      window.testCount = 1770;
    });
    await button("Sync now").click();
    await p.getByText("1,770", { exact: true }).waitFor();
    assert.equal(Object.values(rows[user.id].body.steps)[0].count, 1770);
    const date = await p.getByLabel("Planner date").inputValue();
    rows[user.id].version++;
    rows[user.id].body.tasks.push({
      title: "Incoming task",
      date,
      id: randomUUID(),
      done: false,
      star: false,
    });
    subscriptions.get("space=eq." + user.id)();
    await button("Incoming task").waitFor({ timeout: 3000 });
    await button("Disconnect").click();
    await button("Connect " + provider).waitFor();
    await p.locator(".steps summary").click();
    p.once("dialog", (d) => d.accept());
    await button("Remove saved totals").click();
    await p.locator(".step-head strong").filter({ hasText: "—" }).waitFor();
    assert.deepEqual(rows[user.id].body.steps, {});
    await button("Us").click();
    await p.getByText("Our day", { exact: true }).waitFor();
    assert.equal(await p.locator(".steps").count(), 0);
    assert.equal(rows.Us.body.steps, undefined);
    assert.equal(rows[user.id].body.days[date].gratitudes[0], "Private moment");
    assert.equal(
      await p.getByText("Private moment", { exact: true }).count(),
      0,
    );
    await button("Edit I am affirmations, 0 / 5").click();
    await p.getByLabel("Affirmation 2", { exact: true }).fill("hopeful");
    await button("Save").click();
    await button("Edit I am affirmations, 1 / 5").waitFor();
    assert.equal(rows.Us.body.days[date].affirmations[1], "I am hopeful");
    assert.equal(rows.Us.body.days[date].gratitudes, undefined);
    assert.equal(rows[user.id].body.days[date].affirmations, undefined);
    await button("Sign out").click();
    await button("Sign in").waitFor();
    assert.deepEqual(errors, []);
    await p.close();
    console.log(
      platform,
      "simulated sign-in, planner notification and step UI passed",
    );
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
