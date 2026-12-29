import { legacyPartner } from "./people.js";
import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("review", { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1" } });
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const fill = (name, v) => p.getByLabel(name, { exact: true }).first().fill(v);
  const save = async () => {
    await click("Save");
    await p.locator("dialog").waitFor({ state: "detached" });
  };
  const see = (t) => p.getByText(t, { exact: true }).first().waitFor();
  const audit = async () => {
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    let v = await p.evaluate(async () =>
      (await window.axe.run()).violations.map((x) => [
        x.id,
        x.nodes[0].target,
        x.nodes[0].failureSummary,
      ]),
    );
    console.log("axe", v);
    errors.push(...v);
  };
  await p.goto(server.resolvedUrls.local[0]);
  await see("My day");
  assert.equal(await p.locator(".welcome").count(), 0);
  await fill("Planner date", "2027-01-04");
  await click("Add a priority");
  await fill("Title", "Morning walk");
  await save();
  // Controlled checkboxes reflect the persisted value after the async save.
  async function complete(box) {
    await box.click();
    await box.and(p.locator(":checked")).waitFor();
  }
  await complete(p.getByRole("checkbox", { name: "Morning walk" }));
  await fill("Quick task", "Read");
  await click("Save quick task");
  await click("Prayer 2027-01-04");
  await click("Add glass");
  await click("Good");
  await click("Start");
  await click("Pause");
  await click("Reset timer");
  await click("Add event");
  await fill("Title", "Lunch");
  await fill("Start", "12:00");
  await fill("End", "13:00");
  await save();
  await p.reload();
  await see("My day");
  await fill("Planner date", "2027-01-04");
  await see("Morning walk");
  await see("1 / 8 glasses");
  await audit();
  for (const width of [1440, 820, 390, 320]) {
    await p.setViewportSize({ width, height: 950 });
    await p.screenshot({
      path: "review/home" + width + ".png",
      fullPage: true,
    });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + width,
    );
  }
  await click("Change water target");
  await fill("Glasses per day", "6");
  await save();
  await click("Hydration 2027-01-04");
  await see("6 / 6 glasses");
  await click("Navigation");
  await click("Journal");
  await click("Write");
  await fill("Gratitude", "SECRET JOURNAL");
  await save();
  await see("SECRET JOURNAL");
  await p.setViewportSize({ width: 1440, height: 950 });
  for (const [name, full, initials] of [
    ["Eliana", "Eliana Grace", "EG"],
    ["Elias", "Elias Valor", "EV"],
  ]) {
    const button = p.getByRole("button", { name, exact: true });
    assert.equal(await button.getAttribute("title"), full);
    assert.equal(await button.locator("i").textContent(), initials);
  }
  await click("Elias");
  await see("My day");
  assert.match(await p.locator("h1").innerText(), /Elias$/);
  await fill("Quick task", "EV personal");
  await click("Save quick task");
  await see("EV personal");
  await p.setViewportSize({ width: 320, height: 844 });
  assert(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.querySelector(".switch").offsetTop < 50,
    ),
  );
  await p.screenshot({ path: "review/elias-mobile.png" });
  await p.setViewportSize({ width: 1440, height: 950 });
  assert(!(await p.getByText("Morning walk").count()));
  await click("Us");
  await see("Our day");
  await click("Time together");
  await click("Another");
  await click("Plan date");
  await save();
  await see("A café at home");
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: "review/us.png", fullPage: true });
  await audit();
  await click("Goals");
  await click("Add a goal");
  await fill("Title", "Garden");
  await p
    .getByRole("combobox", { name: "Owner", exact: true })
    .selectOption({ label: "Elias" });
  await fill("Action 1", "Plant three herbs");
  await fill("Why it matters", "Fresh herbs for dinner");
  await fill("Q1 milestone", "Buy pots");
  await save();
  await complete(p.getByRole("checkbox"));
  await click("Edit goal");
  await fill("Title", "Our garden");
  await save();
  await click("Master plan");
  await click("Edit");
  await fill("Home", "Green balcony");
  await save();
  await click("Write Two lives, one team");
  await fill("What we both value", "Peace and friendship");
  await save();
  await click("Memories");
  await click("Add memory in January");
  await fill("Caption", "Together");
  await fill("What made it special?", "Our first sunset of the year");
  const landscape = await browser.newPage();
  await landscape.setViewportSize({ width: 700, height: 914 });
  await landscape.setContent(
    '<body style="margin:0">' +
      (await import("node:fs"))
        .readFileSync("hills.svg", "utf8")
        .replace("0 0 900 240", "562 0 184 240") +
      "</body>",
  );
  await landscape.screenshot({ path: "review/landscape.png" });
  await landscape.close();
  await p.locator("input[type=file]").setInputFiles("review/landscape.png");
  await save();
  await p.locator("img").waitFor();
  await click("Master plan");
  await p.getByLabel("Cover photo", { exact: true }).selectOption({ index: 1 });
  await p.locator("img").first().waitFor();
  await click("Print / Export");
  await see("Our garden");
  const paper = await p.locator(".paper").innerText();
  assert(
    !paper.includes("EV personal") &&
      !paper.toLowerCase().includes(legacyPartner.toLowerCase()),
  );
  assert(paper.includes("Eliana Grace & Elias Valor"));
  assert(paper.includes("EG & EV"));
  assert(!paper.includes("ELIAS VALOR’S NEXT ACTION"));
  assert(
    (await p.locator(".goals-page .sheet-body").innerText()).includes("Elias"),
  );
  await p.locator(".paper img").first().waitFor();
  assert.equal(await p.locator(".paper img").count(), 3);
  assert.equal(
    await p.locator(".sheet[data-page='2'] .check-row svg").count(),
    1,
  );
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
  });
  await p.screenshot({ path: "review/export.png" });
  await p.evaluate(() => window.scrollTo(0, 0));
  assert.deepEqual(
    await p
      .locator(".sheet,.sheet-body,.sheet-box")
      .evaluateAll((nodes) =>
        nodes
          .filter(
            (n) =>
              n.scrollHeight > n.clientHeight + 2 ||
              n.scrollWidth > n.clientWidth + 2,
          )
          .map((n) => n.className),
      ),
    [],
  );
  assert.equal(await p.locator(".sheet").count(), 13);
  await audit();
  assert(!(await p.locator(".paper").innerText()).includes("SECRET JOURNAL"));
  await p.emulateMedia({ media: "print" });
  for (const [section, size] of [
    ["All", 13],
    ["Memories", 2],
    ["Goals", 1],
    ["Dashboard", 1],
    ["Monthly check-in", 1],
  ]) {
    if (section !== "All")
      await p
        .getByLabel("Print section")
        .selectOption(section, { force: true });
    const pdf = await p.pdf({
      path: "review/" + section + ".pdf",
      preferCSSPageSize: true,
      printBackground: true,
    });
    const s = pdf.toString("latin1");
    const boxes = [...s.matchAll(/\/MediaBox\s*\[0 0 ([.\d]+) ([.\d]+)\]/g)];
    assert(
      boxes.length > 0 &&
        boxes.every(
          (b) => Math.abs(+b[1] - 841.89) < 1 && Math.abs(+b[2] - 595.28) < 1,
        ),
    );
    console.log(section, s.match(/\/MediaBox[^\n]+/)?.[0]);
    assert.equal(s.match(/\/Type \/Page\b/g)?.length, size);
  }
  await p.emulateMedia({ media: null });
  await p.getByLabel("Print section").selectOption("All");
  await p.getByLabel("Blank copy").check();
  assert(!(await p.locator(".paper").innerText()).includes("Our garden"));
  const blank = await p.pdf({
    path: "review/Blank.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
  assert.equal(blank.toString("latin1").match(/\/Type \/Page\b/g)?.length, 13);
  await p.getByLabel("Blank copy").uncheck();
  await p.evaluate(() => {
    window.print = () => {
      window.testPrinted = true;
    };
  });
  await click("Print / Save PDF");
  await p.waitForFunction(() => window.testPrinted);
  for (const width of [820, 390, 320]) {
    await p.setViewportSize({ width, height: 920 });
    await p.waitForTimeout(80);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "book overflow " + width,
    );
  }
  await p.setViewportSize({ width: 1440, height: 960 });
  p.on("dialog", (d) => d.accept());
  await click("Goals");
  await click("Edit goal");
  await click("Delete");
  await see("Add a goal");
  await click("Eliana");
  await see("My day");
  await click("Read");
  await fill("Title", "Read a chapter");
  await save();
  await click("Read a chapter");
  await click("Delete");
  await click("Today & Week");
  await see("Day schedule");
  await audit();
  await p.locator(".event").filter({ hasText: "Lunch" }).first().click();
  await fill("Title", "Picnic");
  await save();
  await p.locator(".event").filter({ hasText: "Picnic" }).first().click();
  await click("Delete");
  await click("Vision");
  await click("Edit");
  await fill("Identity", "Curious");
  await save();
  await see("Curious");
  await click("Health 4 of 5");
  await click("Faith 5 of 5");
  await click("Rest 2 of 5");
  await click("Work 3 of 5");
  await click("Relationships 4 of 5");
  await click("Finances 3 of 5");
  await click("Habits & wellness");
  assert.equal(
    await p
      .getByRole("button", { name: "Health 4 of 5" })
      .getAttribute("aria-pressed"),
    "true",
  );
  await p.locator(".balance").screenshot({ path: "review/balance.png" });
  await fill("Planner date", "2027-02-01");
  assert.equal(
    await p
      .getByRole("button", { name: "Health 4 of 5" })
      .getAttribute("aria-pressed"),
    "false",
  );
  await fill("Planner date", "2027-01-04");
  await p.setViewportSize({ width: 320, height: 860 });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "balance overflow",
  );
  await audit();
  await p.setViewportSize({ width: 1440, height: 950 });
  await click("Us");
  await click("Check-in");
  await click("Write");
  await fill("Appreciations", "Kindness");
  await fill("Eliana’s next action", "Choose a date");
  await fill("Elias’s next action", "Pick the music");
  await save();
  await see("Kindness");
  await see("Pick the music");
  await click("Roadmap");
  await click("Edit Q1");
  await fill("Q1", "Summer");
  await save();
  await see("Summer");
  await click("Memories");
  await p.locator(".memory").click();
  await fill("Caption", "Weekend");
  await save();
  await p.locator(".memory").click();
  await click("Delete");
  await p.locator(".memory").waitFor({ state: "detached" });
  await click("Memories");
  await click("Add memory in January");
  await fill("Caption", "Picnic");
  await fill(
    "What made it special?",
    "A lovely afternoon. ".repeat(140) + "A final line.",
  );
  await save();
  await click("Add memory in January");
  await fill("Caption", "Second memory");
  await save();
  await click("Print / Export");
  await p.getByLabel("Print section").selectOption("Memories");
  await p.locator(".continuation").first().waitFor();
  assert(
    (await p.locator(".continuation-text").allTextContents())
      .join("")
      .endsWith("A final line."),
  );
  await see("More moments together");
  const extended = await p.pdf({
    path: "review/Extra.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
  assert.equal(
    extended.toString("latin1").match(/\/Type \/Page\b/g)?.length,
    await p.locator(".sheet").count(),
  );
  await click("Overview");
  await click("Next memory");
  await see("Second memory");
  await click("Previous memory");
  await see("Picnic");
  await click("Time together");
  assert.equal(
    await p
      .getByRole("button", { name: "Time together" })
      .getAttribute("aria-pressed"),
    "false",
  );
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.reload();
  await p.locator(".welcome[open]").waitFor();
  assert.equal(await p.locator("#greeting").innerText(), "Eliana & Elias");
  await p.waitForTimeout(1800);
  await p.screenshot({ path: "review/welcome.png" });
  await p.locator(".welcome").waitFor({ state: "detached" });
  await click("Replay welcome");
  await click("Skip intro");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.reload();
  await p.locator(".welcome[open]").waitFor();
  await p.waitForTimeout(1750);
  await p.screenshot({ path: "review/welcome-mobile.png" });
  await p.keyboard.press("Escape");
  await p.locator(".welcome").waitFor({ state: "detached" });
  // Simulate an earlier install in a disposable profile. Reopen it after saving
  // to check that old album paths, owner labels and shared prompts survive.
  const old = await browser.newPage({ reducedMotion: "reduce" });
  old.setDefaultTimeout(5000);
  old.on("pageerror", (e) => errors.push(e.message));
  await old.goto(server.resolvedUrls.local[0]);
  await old.getByText("My day", { exact: true }).waitFor();
  await old.evaluate(async (former) => {
    const db = await new Promise((resolve) => {
      const request = indexedDB.open("keyval-store");
      request.onsuccess = () => resolve(request.result);
    });
    const tx = db.transaction("keyval", "readwrite");
    const store = tx.objectStore("keyval");
    const empty = {
      events: [],
      tasks: [],
      goals: [],
      notes: {},
      days: {},
      photos: [],
      plan: {},
    };
    const date = "2027-01-04";
    const path = former + "/vision.png";
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    store.put(
      new Blob(
        [
          Uint8Array.from(atob(canvas.toDataURL().split(",")[1]), (c) =>
            c.charCodeAt(0),
          ),
        ],
        { type: "image/png" },
      ),
      path,
    );
    store.put(
      {
        version: 4,
        body: {
          ...empty,
          photos: [{ id: "v", date, path, title: "Vision" }],
          notes: { [date]: { Gratitude: "Original words by " + former } },
        },
      },
      "life:" + former,
    );
    store.put(
      {
        version: 2,
        body: {
          ...empty,
          plan: {
            [former + "’s word"]: "Patience",
            [former + " chooses"]: "Listen",
          },
          notes: {
            "2027-01": { [former + "’s next action"]: "Walk together" },
          },
          tasks: [
            {
              id: "t",
              date,
              title: "Water seedlings",
              owner: former,
              star: true,
              done: false,
            },
          ],
          goals: [
            {
              id: "g",
              date,
              title: "Learn",
              period: "Annual",
              owner: former,
              steps: [],
              actions: [{ title: "Read", done: false }],
            },
          ],
        },
      },
      "life:Us",
    );
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = reject;
    });
    db.close();
  }, legacyPartner);
  const press = (label) =>
    old.getByRole("button", { name: label, exact: true }).click();
  await old.getByLabel("Planner date").fill("2027-01-04");
  await press("Elias");
  await press("Journal");
  await old
    .getByText("Original words by " + legacyPartner, { exact: true })
    .waitFor();
  await press("Overview");
  await press("Add glass");
  await old.getByText("1 / 8 glasses", { exact: true }).waitFor();
  await old.reload();
  await old.getByLabel("Planner date").fill("2027-01-04");
  await press("Elias");
  await old.getByText("1 / 8 glasses", { exact: true }).waitFor();
  await press("Vision");
  await old.locator(".memory img").waitFor();
  await press("Us");
  await old
    .locator(".line button")
    .filter({ hasText: "Water seedlings" })
    .click();
  assert.equal(
    await old
      .getByRole("combobox", { name: "Owner", exact: true })
      .inputValue(),
    "Elias Valor",
  );
  await press("Save");
  await old.locator("dialog").waitFor({ state: "detached" });
  await press("Check-in");
  await old.getByText("Elias’s next action", { exact: true }).waitFor();
  await old.getByText("Walk together", { exact: true }).waitFor();
  await press("Print / Export");
  await old.locator(".paper").waitFor();
  const restored = await old.locator(".paper").innerText();
  for (const label of [
    "Patience",
    "Listen",
    "Walk together",
    "Eliana Grace & Elias Valor",
  ])
    assert(restored.includes(label), label);
  assert(!restored.includes(legacyPartner));
  assert(
    (await old.locator(".goals-page .sheet-body").innerText()).includes(
      "Elias",
    ),
  );
  await old.close();
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await browser?.close();
  server.httpServer.close();
}
