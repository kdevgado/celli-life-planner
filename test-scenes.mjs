// Exercise the actual canvas, saved planner state and motion preferences in Chrome.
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
    viewport: { width: 1440, height: 950 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("https://api.open-meteo.com/**", (r) =>
    r.fulfill({
      json: {
        current: {
          time: "2027-01-04T13:00",
          temperature_2m: 25,
          weather_code: 1,
          is_day: 1,
        },
        daily: { temperature_2m_max: [26], temperature_2m_min: [19] },
      },
    }),
  );
  const btn = (name, pressed) =>
    p.getByRole("button", { name, exact: true, pressed }).first();
  const click = (name) => btn(name).click();
  const date = (d) => p.getByLabel("Planner date").fill(d);
  const hero = p.locator(".hero");
  const canvas = hero.locator("canvas");
  const waitFor = (name, pressed) => btn(name, pressed).waitFor();
  const audit = async () => {
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    // The open dialog fades in. Measure text at the final opacity.
    await p.evaluate(() =>
      Promise.allSettled(
        (document.querySelector("dialog[open]")?.getAnimations() ?? []).map(
          (a) => a.finished,
        ),
      ),
    );
    const violations = await p.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]),
    );
    assert.deepEqual(violations, []);
  };
  const fit = async () => {
    await p.evaluate(() => document.fonts.ready);
    assert(
      await p.evaluate(() => {
        const hero = document.querySelector(".hero").getBoundingClientRect();
        const els = [
          ...document.querySelectorAll(
            ".hero button, .hero h1, .hero .conditions, .scene-editor, dialog[open]",
          ),
        ];
        return (
          document.documentElement.scrollWidth <= innerWidth &&
          els.every((el) => {
            const rect = el.getBoundingClientRect();
            return (
              el.scrollWidth <= el.clientWidth + 2 &&
              (!el.closest(".hero") ||
                (rect.left >= hero.left && rect.right <= hero.right + 1))
            );
          })
        );
      }),
      "Horizontal overflow at " + p.viewportSize().width,
    );
  };
  const choose = async (name, light) => {
    await click("Scenes");
    await click(name);
    await click(light);
    await click("Save scene");
    await p.locator("dialog").waitFor({ state: "detached" });
  };
  const frame = () => canvas.evaluate((c) => c.toDataURL("image/png"));
  const motion = async (playing) => {
    await p.waitForTimeout(140);
    const before = await frame();
    await p.waitForTimeout(245);
    assert.equal(before !== (await frame()), playing);
  };
  await p.addInitScript(() => {
    window.drops = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const result = start.apply(this, args);
      if (Math.abs(this.buffer.duration - 0.6) < 0.001)
        window.drops.push(args[1]);
      return result;
    };
  });
  const heard = async (expected) => {
    await p.waitForFunction(
      (count) => window.drops.length >= count,
      expected.length,
    );
    assert.deepEqual(await p.evaluate(() => window.drops), expected);
  };
  await p.goto(server.resolvedUrls.local[0]);
  await date("2027-01-04");
  await waitFor("Scenes");
  assert.equal(await hero.getAttribute("data-scene"), "pond");
  await motion(false);
  assert.equal(await btn("Pause scene").count(), 0);
  await btn("Prayer in scene").tap();
  await waitFor("Prayer 2027-01-04", true);
  assert.equal(
    await p.locator('.habit-label[data-habit="0"] small').innerText(),
    "1 / 7 days",
  );
  await click("Reading 2027-01-04");
  await waitFor("Reading in scene", true);
  await btn("Movement in scene").press("Enter");
  await waitFor("Movement 2027-01-04", true);
  await click("Movement 2027-01-04");
  await waitFor("Movement in scene", false);
  await heard([0.2, 0.2, 0.4, 0]);
  await date("2027-01-05");
  await waitFor("Reading in scene", false);
  await date("2027-01-04");
  await waitFor("Prayer in scene", true);
  await click("Scenes");
  await click("Snow village");
  await click("Night");
  await audit();
  await p.screenshot({ path: "review/choose-scene.png" });
  await p.keyboard.press("Escape");
  assert.equal(await hero.getAttribute("data-scene"), "pond");
  for (const [name, light, id] of [
    ["Koi pond", "Day", "pond"],
    ["Flower meadow", "Day", "meadow"],
    ["Still lake", "Night", "lake"],
    ["Snow village", "Night", "snow"],
  ]) {
    await choose(name, light);
    assert.equal(await hero.getAttribute("data-scene"), id);
    assert.equal(await hero.getAttribute("data-light"), light.toLowerCase());
    await p.waitForTimeout(160);
    await hero.screenshot({ path: "review/" + id + "-banner.png" });
    if (id === "pond")
      await p.screenshot({ path: "review/overview-day.png", fullPage: true });
    if (id === "lake" || id === "pond") await audit();
  }
  await p.reload();
  await waitFor("Scenes");
  assert.equal(await hero.getAttribute("data-scene"), "snow");
  await click("Elias");
  await waitFor("Scenes");
  assert.equal(await hero.getAttribute("data-scene"), "pond");
  await waitFor("Prayer in scene", false);
  await choose("Koi pond", "Night");
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await motion(true);
  await canvas.tap({ position: { x: 500, y: 45 } });
  await click("Pause scene");
  await motion(false);
  await click("Us");
  await waitFor("Play scene");
  await motion(false);
  await click("Play scene");
  await choose("Still lake", "Night");
  await motion(true);
  await date("2027-01-04");
  await click("Together in scene");
  await waitFor("Time together", true);
  await click("An act of appreciation");
  await waitFor("Kindness in scene", true);
  await heard([0.2, 0.2]);
  await date("2027-01-11");
  await waitFor("Kindness in scene", false);
  await date("2027-01-05");
  await waitFor("Together in scene", true);
  await click("Customize");
  await click("Hide This week together");
  await click("Save layout");
  await waitFor("Scenes");
  assert.equal(await hero.locator(".scene-marks").count(), 0);
  await click("Elias");
  await waitFor("Scenes");
  for (const width of [
    1440, 1230, 1071, 981, 820, 791, 690, 595, 594, 390, 320,
  ]) {
    await p.setViewportSize({ width, height: 850 });
    await fit();
    if (width === 390 || width === 820)
      await p.screenshot({ path: "review/banner-" + width + ".png" });
  }
  await click("Scenes");
  await fit();
  await audit();
  await click("Close");
  await btn("Movement in scene").tap();
  await waitFor("Movement 2027-01-05", true);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await motion(false);
  assert.deepEqual(errors, []);
  console.log(
    "Four animated scenes, persistence, markers, separate spaces, layout, keyboard, accessibility, touch and pause passed.",
  );
} finally {
  await browser?.close();
  server.httpServer.close();
}
