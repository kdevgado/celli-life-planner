import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("review", { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  await p.route("https://api.open-meteo.com/**", (r) => r.abort());
  const button = (name) => p.getByRole("button", { name, exact: true }).first();
  const click = (name) => button(name).click();
  const field = (name) => p.getByLabel(name, { exact: true });
  const save = async () => {
    await click("Save");
    await p.locator("dialog").waitFor({ state: "detached" });
  };
  const check = (name) => p.getByRole("checkbox", { name, exact: true });
  const tick = async (name, state = true) => {
    await check(name).click();
    await check(name)
      .and(p.locator(state ? ":checked" : ":not(:checked)"))
      .waitFor();
  };
  const audit = async () => {
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    assert.deepEqual(
      await p.evaluate(async () =>
        (await window.axe.run()).violations.map((v) => [
          v.id,
          v.nodes[0].target,
          v.nodes[0].failureSummary,
        ]),
      ),
      [],
    );
  };
  const fits = async () =>
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll(".goal-note,dialog")].every(
            (n) => n.scrollWidth <= n.clientWidth + 1,
          ),
      ),
    );
  await p.goto(server.resolvedUrls.local[0]);
  await field("Planner date").fill("2027-01-04");
  await click("Goals");
  await audit();
  const samples = [
    [
      "Our spring garden",
      "Home",
      "Grow herbs for our kitchen",
      ["Choose a sunny spot", "Buy a few clay pots", "Plant the first seeds"],
    ],
    [
      "A weekend by the sea",
      "Joy",
      "Make time to slow down",
      ["Find a little cottage", "Book the train", "Plan a coastal walk"],
    ],
    [
      "Read twelve books",
      "Personal growth",
      "Finish one book each month",
      ["Pick a reading list", "Join the library", "Set aside 20 minutes"],
    ],
    ["Host a Sunday lunch", "Family", "Gather everyone around the table", []],
  ];
  for (const [title, area, reason, items] of samples) {
    await click("Add a goal");
    await field("Title").fill(title);
    await p
      .getByRole("combobox", { name: "Life area" })
      .selectOption({ label: area });
    await field("Why it matters").fill(reason);
    for (const [i, item] of items.entries()) {
      if (i) await click("Add action");
      await field("Action " + (i + 1)).fill(item);
      await field("Action " + (i + 1) + " due date").fill(
        "2027-02-" + (10 + i * 4),
      );
    }
    if (title === samples[0][0])
      await field("Q1 milestone").fill("Prepare the garden bed");
    await save();
    if (items[0]) await tick(items[0]);
  }
  await tick("Join the library");
  const first = p.locator(".goal-note").first();
  await first.locator("summary").click();
  await p
    .getByText("Prepare the garden bed", { exact: false })
    .first()
    .waitFor();
  assert.equal(
    await first.getByRole("progressbar").getAttribute("aria-valuenow"),
    "33",
  );
  await p.screenshot({ path: "review/goals-checklists.png", fullPage: true });
  await audit();
  const title = samples[3][0];
  await field("Next step for " + title).fill("Send invitations");
  await field("Next step due date for " + title).fill("2027-03-11");
  await click("Add step to " + title);
  await tick("Send invitations");
  await p.getByRole("button", { name: /^Complete\s*1/ }).click();
  assert.equal(await p.locator(".goal-note").count(), 1);
  await click("Edit goal");
  assert.equal(await field("Action 1 due date").inputValue(), "2027-03-11");
  await field("Action 1 due date").fill("2027-03-12");
  await p.getByRole("combobox", { name: "Card colour" }).selectOption("Peach");
  await p.setViewportSize({ width: 320, height: 840 });
  await fits();
  await audit();
  await save();
  await fits();
  await p.screenshot({ path: "review/goal-phone.png", fullPage: true });
  await p.setViewportSize({ width: 1440, height: 960 });
  await p.reload();
  await p.locator('[data-block="goals"] .goal-note').first().waitFor();
  await tick("Buy a few clay pots");
  await click("View goals");
  assert.equal(await p.locator(".goal-note").count(), 4);
  assert.equal(
    await first.getByRole("progressbar").getAttribute("aria-valuenow"),
    "67",
  );
  assert.equal(
    await p.locator(".goal-note").last().getAttribute("data-tone"),
    "Peach",
  );
  await tick("Send invitations", false);
  await click("Print / Export");
  await p
    .locator(".paper")
    .getByText(/Send invitations · 12 Mar/)
    .first()
    .waitFor();
  await click("Us");
  await click("Goals");
  assert.equal(await p.locator(".goal-note").count(), 0);
  for (const label of ["One", "Two", "Three"]) {
    await click("Add a goal");
    await field("Title").fill(label);
    await save();
  }
  assert.equal(await button("Add a goal").count(), 0);
  await click("Overview");
  await field("Next step for One").fill("Pick a date");
  await click("Add step to One");
  await tick("Pick a date");
  await click("Goals");
  assert(await check("Pick a date").isChecked());
  // A saved personal layout from before the addition of goal cards.
  await p.evaluate(async () => {
    const db = await new Promise((resolve) => {
      const open = indexedDB.open("keyval-store");
      open.onsuccess = () => resolve(open.result);
    });
    const tx = db.transaction("keyval", "readwrite");
    tx.objectStore("keyval").put(
      {
        version: 1,
        body: {
          events: [],
          tasks: [],
          photos: [],
          days: {},
          notes: {},
          plan: {},
          overview: {
            order: ["progress", "timer", "priorities"],
            hidden: ["timer"],
            weather: "off",
          },
          goals: [
            {
              id: "earlier",
              title: "My earlier goal",
              date: "2027-06-30",
              period: "Q2",
              steps: ["", "Go outside", "", ""],
              actions: [{ title: "Find a walking route", done: true }],
            },
          ],
        },
      },
      "life:Elias Valor",
    );
    await new Promise((resolve) => (tx.oncomplete = resolve));
    db.close();
  });
  await click("Elias");
  await button("Customize").waitFor();
  assert.equal(await p.locator(".goal-note").count(), 0);
  assert.equal(
    await p.locator("[data-block]").first().getAttribute("data-block"),
    "progress",
  );
  assert.equal(await p.locator('[data-block="timer"]').count(), 0);
  await click("Customize");
  await click("Choose blocks");
  await check("My goals").check();
  await click("Save layout");
  await button("Customize").waitFor();
  assert(await check("Find a walking route").isChecked());
  assert.equal(await p.locator(".goal-note").count(), 1);
  await click("Edit goal");
  assert.equal(await field("Q2 milestone").inputValue(), "Go outside");
  await field("Action 1 due date").fill("2027-06-21");
  await save();
  await p
    .getByText("Due 21 June", { exact: true })
    .or(p.getByText("Due 21 Jun", { exact: true }))
    .first()
    .waitFor();
  assert(await check("Find a walking route").isChecked());
  assert.deepEqual(errors, []);
  console.log(
    "Goal cards, daily steps, dates, edit, completion, overview, filters, print and separate spaces passed.",
  );
} finally {
  await browser?.close();
  server.httpServer.close();
}
