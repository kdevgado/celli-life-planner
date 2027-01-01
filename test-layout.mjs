import { testReflections } from "./test-reflections.mjs";
import { demoPreview } from "./demo-preview.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("review", { recursive: true });
const server = await demoPreview("test-layout");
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
    await btn("Customize").waitFor();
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
  // Observe real decoding and playback in Chrome without replacing the audio engine.
  await p.addInitScript(() => {
    window.played = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const result = start.apply(this, args);
      window.played.push({
        offset: args[1],
        rate: this.playbackRate.value,
        duration: this.buffer.duration,
      });
      return result;
    };
  });
  await p.goto(server.resolvedUrls.local[0]);
  await btn("Customize").waitFor();
  const original = await order();
  assert.equal(original.length, 10);
  await click("Customize");
  await p.locator(".arranging .tile-surface").first().waitFor();
  await p.screenshot({ path: "review/customize.png" });
  await audit();
  const handle = p.locator('[data-block="progress"] .tile-drag-pad');
  const start = await handle.boundingBox();
  const target = await p
    .locator('[data-block="priorities"] .tile-drag-pad')
    .boundingBox();
  await p.mouse.move(start.x + start.width / 2, start.y + 45);
  await p.mouse.down();
  await p.mouse.move(start.x + start.width / 2 - 25, start.y + 30, {
    steps: 4,
  });
  await p.waitForTimeout(120);
  await p.mouse.move(target.x + 100, target.y + 12, { steps: 16 });
  await p.locator('[data-block="priorities"].receiving').waitFor();
  await p.screenshot({ path: "review/dropping.png" });
  await p.mouse.up();
  await p.waitForFunction(() => window.played.some((x) => x.offset === 0));
  const fx = await p.evaluate(() => window.played);
  assert(fx.some((x) => x.offset === 0.75));
  assert(fx.some((x) => x.offset === 0.375));
  assert(fx.every((x) => Math.abs(x.duration - 1.125) < 0.01));
  assert.equal(await p.locator(".sprinkles").first().isVisible(), false);
  await p.waitForTimeout(120);
  await click("Sound on");
  await btn("Sound off").waitFor();
  const mutedCount = await p.evaluate(() => window.played.length);
  await p.waitForFunction(
    () => document.querySelector("[data-block]").dataset.block === "progress",
  );
  // PointerSensor consumes the synthetic click immediately after a drop.
  await p.waitForTimeout(100);
  await click("Hide Mood check-in");
  await btn("Show Mood check-in").waitFor();
  await p.getByLabel("Weather placement").selectOption("card");
  await save();
  const saved = await order();
  assert.equal(await p.evaluate(() => window.played.length), mutedCount);
  await p.locator(".saved-layout").waitFor();
  assert.equal(saved[0], "progress");
  assert(!saved.includes("mood"));
  assert(saved.includes("weather"));
  await p.reload();
  await p.locator('[data-block="weather"] .conditions').waitFor();
  assert.deepEqual(await order(), saved);
  await click("Customize");
  await btn("Sound off").waitFor();
  await click("Sound off");
  await p.waitForFunction(() => window.played.length > 0);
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
    await btn("Cancel").focus();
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
  await p.locator(".overview-tile.lifted").waitFor();
  await p.keyboard.press("ArrowUp");
  await p.waitForTimeout(180);
  await p.keyboard.press("Space");
  await save();
  assert.equal((await order())[1], "timer");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await click("Customize");
  await p.waitForTimeout(420);
  const cdp = await context.newCDPSession(p);
  const touch = (type, x, y) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }],
    });
  const positions = async (selector) => {
    const box = await p.locator(selector).boundingBox();
    return { x: Math.round(box.x + 45), y: Math.round(box.y + 50) };
  };
  const first = await positions('[data-block="priorities"] .tile-drag-pad');
  const second = await positions('[data-block="timer"] .tile-drag-pad');
  await touch("touchStart", second.x, second.y);
  await p.waitForTimeout(200);
  await touch("touchMove", first.x + 36, first.y + 50);
  await p.locator('[data-block="priorities"].receiving').waitFor();
  await p.waitForTimeout(320);
  await p.screenshot({ path: "review/touch-drag.png" });
  await touch("touchEnd");
  await p.locator('[data-block="timer"] .sprinkles svg').first().waitFor();
  assert.equal((await order())[0], "timer");
  await p.waitForTimeout(520);
  const previous = await order();
  await touch("touchStart", second.x, second.y);
  await touch("touchMove", second.x, second.y - 92);
  await touch("touchMove", second.x, second.y - 170);
  await touch("touchEnd");
  await p.waitForFunction(() => scrollY > 20);
  assert.deepEqual(await order(), previous);
  // Let the browser finish the inertial swipe before sending a tap.
  await p.waitForTimeout(1000);
  await btn("Cancel").tap();
  await btn("Customize").waitFor();
  await p.setViewportSize({ width: 1440, height: 925 });
  await click("Customize");
  await p.waitForTimeout(360);
  const a = await positions('[data-block="priorities"] .tile-drag-pad');
  const b = await positions('[data-block="progress"] .tile-drag-pad');
  await p.mouse.move(a.x, a.y);
  await p.mouse.down();
  await p.mouse.move(b.x - 50, b.y + 50, { steps: 14 });
  await p.waitForTimeout(400);
  await p.screenshot({ path: "review/drag-motion.png" });
  await p.keyboard.press("Escape");
  await p.mouse.up();
  await btn("Cancel").waitFor();
  // dnd-kit consumes clicks immediately following a drag, including a cancel.
  await p.waitForTimeout(100);
  assert.equal((await order())[0], "priorities");
  await click("Cancel");
  // The picker can start completely blank without changing the stored order.
  await p.emulateMedia({ reducedMotion: "reduce" });
  const reordered = await order();
  const check = (name) => p.getByRole("checkbox", { name, exact: true });
  await click("Customize");
  await click("Choose blocks");
  await p.screenshot({ path: "review/block-picker.png" });
  await audit();
  await check("Weather").uncheck();
  assert.equal(await p.getByLabel("Weather placement").inputValue(), "off");
  await check("Weather").check();
  assert.equal(await p.getByLabel("Weather placement").inputValue(), "banner");
  await click("Hide all");
  assert.deepEqual(await order(), []);
  await save();
  await p.reload();
  await btn("Customize").waitFor();
  await p.locator(".empty-layout").waitFor();
  assert.equal(await p.locator(".conditions").count(), 0);
  await p.setViewportSize({ width: 320, height: 820 });
  await click("Customize");
  await click("Choose blocks");
  await fits();
  await check("Steps").check();
  assert.deepEqual(await order(), ["steps"]);
  await click("Hide Steps");
  assert(!(await check("Steps").isChecked()));
  await check("Gratitude").check();
  await save();
  await p.setViewportSize({ width: 1320, height: 840 });
  const area = await p.locator(".overview-grid").boundingBox();
  const single = await p.locator(".gratitudes").boundingBox();
  assert(Math.abs(single.x + single.width / 2 - area.x - area.width / 2) < 1);
  await click("Customize");
  await click("Show I am affirmations");
  await save();
  const pair = await p.locator(".gratitudes").boundingBox();
  assert(pair.width > area.width * 0.47);
  await click("Customize");
  await click("Choose blocks");
  await click("Show all");
  await save();
  assert.deepEqual(await order(), reordered);
  await p.locator(".hero .conditions").waitFor();
  await testReflections({ p, btn, click, fits, audit, save });
  assert.deepEqual(errors, []);
  console.log(
    "Overview drag, touch controls, keyboard, visibility, reset, persistence and per-space layouts passed.",
  );
} finally {
  await browser?.close();
  server.httpServer.close();
}
