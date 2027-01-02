// Compare the same saved board across responsive editing, the bound planner,
// individual export and native browser printing. Only local fixture data is used.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { demoPreview } from "./demo-preview.mjs";

const server = await demoPreview("vision-print");
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
page.setDefaultTimeout(9000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const click = (name) =>
  page.getByRole("button", { name, exact: true }).first().click();
const sections = page.getByLabel("Print section", { exact: true });
const board = page.locator(".vision-sheet .sheet-body");
const loaded = async (count) => {
  await page
    .locator(".vision-sheet img")
    .nth(count - 1)
    .waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (img) => img.decode()));
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  });
  await page.mouse.move(0, 0);
};
// Compare unscaled geometry. A different crop or a responsive reflow
// changes at least one of these values, even at phone preview sizes.
const layout = () =>
  board.evaluateAll((sheets) =>
    sheets.map((body) => {
      const area = body.getBoundingClientRect();
      const normal = (value) => Math.round((1000 * value) / area.width);
      return {
        aspect: normal(area.height),
        items: [
          ...body.querySelectorAll(
            ".vision-tile, img, .vision-quote, .cut-words, .wish span, .personal-stamp, .vision-tile svg, .vision-tile:not([data-caption=hover]) span",
          ),
        ].map((el) => {
          const rect = el.getBoundingClientRect(),
            css = getComputedStyle(el);
          return [
            el.tagName === "IMG"
              ? el.naturalWidth
              : el.matches("span, .vision-quote, .personal-stamp")
                ? el.innerText
                : "",
            css.objectFit,
            css.objectPosition,
            css.color,
            css.backgroundColor,
            normal(rect.left - area.left),
            normal(rect.top - area.top),
            normal(rect.width),
            normal(rect.height),
          ];
        }),
      };
    }),
  );
async function pdf(name, total) {
  const bytes = await page.pdf({
    path: "review/" + name + ".pdf",
    preferCSSPageSize: true,
    printBackground: false,
  });
  const raw = bytes.toString("latin1");
  assert.equal(raw.match(/\/Type \/Page\b/g)?.length, total, name);
  const media = [...raw.matchAll(/\/MediaBox\s*\[0 0 ([.\d]+) ([.\d]+)\]/g)];
  assert(
    media.length > 0 &&
      media.every(
        (m) => Math.abs(+m[1] - 841.89) < 1 && Math.abs(+m[2] - 595.28) < 1,
      ),
  );
}
async function design(mode, caption) {
  await page.locator(".vision summary").click();
  await page.getByLabel("Board title").fill("Days worth remembering");
  await page
    .getByLabel("Words to live by")
    .fill("Make room for small adventures");
  await page
    .getByRole("combobox", { name: "Layout", exact: true })
    .selectOption(mode);
  await page
    .getByRole("combobox", { name: "Collage captions", exact: true })
    .selectOption(caption);
  await click("Save board");
  await page.locator(".vision summary").click();
  await page.locator(".mosaic." + mode).waitFor();
}
try {
  await page.route("https://**", (r) => r.abort());
  await page.goto(server.resolvedUrls.local[0]);
  await click("Vision");
  // Distinct portrait and landscape images expose order, rotation and cropping changes.
  const pictures = await page.evaluate(() => {
    const colours = [
      "#934562",
      "#42737b",
      "#de9378",
      "#708357",
      "#7f698b",
      "#d49823",
    ];
    return Array.from({ length: 11 }, (_, i) => {
      const c = document.createElement("canvas");
      c.width = (i % 2 ? 750 : 450) + i;
      c.height = i % 2 ? 420 : 640;
      const ctx = c.getContext("2d");
      ctx.fillStyle = colours[i % colours.length];
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = "#fff4c3";
      ctx.lineWidth = 16;
      ctx.strokeRect(20, 20, c.width - 40, c.height - 40);
      ctx.fillStyle = "white";
      ctx.font = "bold 92px Georgia";
      ctx.textAlign = "center";
      ctx.fillText(String(i + 1), c.width / 2, c.height / 2 + 28);
      return c.toDataURL().split(",")[1];
    });
  });
  await page.getByLabel("Import vision photos").setInputFiles(
    pictures.map((png, i) => ({
      name: "Summer " + (i + 1) + ".png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    })),
  );
  await loaded(11);
  await click("Summer 1");
  await page.getByLabel("Caption", { exact: true }).fill("New places");
  await page.getByLabel("Collage framing").selectOption("whole");
  await click("Save");
  await click("Add vision");
  await page.getByLabel("Caption", { exact: true }).fill("Learn to sail");
  await click("Save");
  await click("Rearrange");
  for (const [mode, caption] of [
    ["collage", "written"],
    ["squares", "all"],
  ]) {
    await design(mode, caption);
    await page.reload();
    await click("Vision");
    await loaded(11);
    assert.equal(await board.count(), 2);
    const expected = await layout();
    assert(expected.every((s) => s.aspect === 641));
    await board.first().screenshot({ path: "review/" + mode + "-editor.png" });
    await page.setViewportSize({ width: 375, height: 812 });
    await loaded(11);
    assert.deepEqual(await layout(), expected);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await click("Zoom in");
    assert(
      await page
        .locator(".board-viewport")
        .evaluate((el) => el.scrollWidth > el.clientWidth),
    );
    await loaded(11);
    assert.deepEqual(await layout(), expected);
    await page.emulateMedia({ media: "print" });
    assert.deepEqual(await layout(), expected);
    assert(await page.locator(".vision header").isHidden());
    await pdf(mode + "-direct", 2);
    await page.emulateMedia({ media: null });
    await click("Print board");
    assert.equal(await sections.inputValue(), "Vision");
    await loaded(11);
    assert.deepEqual(await layout(), expected);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await loaded(11);
    assert.equal(
      await page.locator(".paper .board-heading").first().innerText(),
      "Days worth remembering",
    );
    const printText = await page.locator(".paper").innerText();
    assert(
      printText.includes("New places") && printText.includes("Learn to sail"),
    );
    assert.equal(printText.includes("Summer 2"), mode === "squares");
    assert.deepEqual(await layout(), expected);
    await page.emulateMedia({ media: "print" });
    assert.deepEqual(await layout(), expected);
    await pdf(mode + "-standalone", 2);
    await page.emulateMedia({ media: null });
    await sections.selectOption("All");
    await loaded(11);
    assert.deepEqual(await layout(), expected);
    await pdf(mode + "-book", 7);
    await page.getByLabel("Blank copy").check();
    assert.equal(await page.locator(".paper img").count(), 0);
    assert(!(await page.locator(".paper").innerText()).includes("New places"));
    await click("Vision");
    await loaded(11);
    console.log(
      mode,
      "matches across mobile, desktop, PDF preview, direct print and complete planner",
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
