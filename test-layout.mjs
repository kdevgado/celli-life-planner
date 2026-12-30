import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("review", { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1" } });
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 925 },
    reducedMotion: "reduce",
    hasTouch: true,
  });
  await context.route("https://api.open-meteo.com/**", (r) =>
    r.fulfill({
      json: {
        current: {
          time: "2027-01-04T13:00",
          temperature_2m: 21,
          weather_code: 0,
          is_day: 1,
        },
      },
    }),
  );
  const p = await context.newPage();
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const click = (name) => btn(name).click();
  const order = () =>
    p
      .locator("[data-block]")
      .evaluateAll((nodes) => nodes.map((el) => el.dataset.block));
  const save = async () => {
    await click("Save layout");
    await p.locator("dialog").waitFor({ state: "detached" });
  };
  const audit = async () => {
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const violations = await p.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]),
    );
    assert.deepEqual(violations, []);
  };
  const fits = async () =>
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll("dialog,.overview-tile")].every(
            (e) => e.scrollWidth <= e.clientWidth + 1,
          ),
      ),
    );
  await p.goto(server.resolvedUrls.local[0]);
  await btn("Customize").waitFor();
  const original = await order();
  assert.equal(original.length, 7);
  await click("Customize");
  await p.locator(".layout-row").first().waitFor();
  await p.screenshot({ path: "review/customize.png" });
  await audit();
  const handle = btn("Drag Daily progress");
  const start = await handle.boundingBox();
  const target = await btn("Drag Top priorities & to-dos").boundingBox();
  await p.mouse.move(start.x + 16, start.y + 16);
  await p.mouse.down();
  await p.mouse.move(target.x + 17, target.y + 12, { steps: 16 });
  await p.mouse.up();
  await p.waitForFunction(
    () =>
      document.querySelector("[data-layout-id]").dataset.layoutId ===
      "progress",
  );
  // PointerSensor consumes the synthetic click immediately after a drop.
  await p.waitForTimeout(100);
  await click("Hide Mood check-in");
  await btn("Show Mood check-in").waitFor();
  await p.getByLabel("Weather placement").selectOption("card");
  await save();
  const saved = await order();
  assert.equal(saved[0], "progress");
  assert(!saved.includes("mood"));
  assert(saved.includes("weather"));
  await p.reload();
  await p.locator('[data-block="weather"] .conditions').waitFor();
  assert.deepEqual(await order(), saved);
  await click("Customize");
  await click("Move Focus timer up");
  await click("Show Mood check-in");
  await click("Cancel");
  assert.deepEqual(await order(), saved);
  await click("Elias");
  await btn("Customize").waitFor();
  assert.deepEqual(await order(), original);
  await click("Customize");
  await click("Move Steps up");
  await save();
  assert.equal((await order())[5], "steps");
  await click("Us");
  await click("Customize");
  await click("Move Our priorities down");
  await click("Hide Memories");
  await save();
  assert.equal((await order())[0], "progress");
  assert(!(await order()).includes("memories"));
  await click("Eliana");
  await btn("Customize").waitFor();
  assert.deepEqual(await order(), saved);
  for (const width of [1024, 820, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 810 });
    await fits();
    await btn("Customize").tap();
    await fits();
    if (width === 390)
      await p.screenshot({ path: "review/customize-mobile.png" });
    await btn("Move Steps up").tap();
    await p.keyboard.press("Escape");
    assert.deepEqual(await order(), saved);
  }
  await click("Customize");
  await click("Reset layout");
  await save();
  assert.deepEqual(await order(), original);
  await click("Customize");
  const timer = btn("Drag Focus timer");
  await timer.focus();
  await p.keyboard.press("Space");
  await p.locator(".layout-row.dragging").waitFor();
  await p.keyboard.press("ArrowUp");
  await p.waitForTimeout(180);
  await p.keyboard.press("Space");
  await save();
  assert.equal((await order())[1], "timer");
  assert.deepEqual(errors, []);
  console.log(
    "Overview drag, touch controls, keyboard, visibility, reset, persistence and per-space layouts passed.",
  );
} finally {
  await browser?.close();
  server.httpServer.close();
}
