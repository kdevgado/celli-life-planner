import assert from "node:assert/strict";

export async function testReflections({ p, btn, click, fits, audit, save }) {
  const field = (name) => p.getByLabel(name, { exact: true });
  const date = "2027-03-11";
  const setDate = (value) => field("Planner date").fill(value);
  const card = (kind) => p.locator(".daily-list." + kind);
  const lines = (kind) => card(kind).locator(".daily-row");
  const count = async (kind, n) => {
    await card(kind)
      .locator("header button")
      .getByText(n + " / 5", { exact: true })
      .waitFor();
    assert.equal(await lines(kind).count(), 5);
    assert.equal(await card(kind).locator(".filled").count(), n);
  };
  async function write() {
    await click("Save");
    await p.getByRole("dialog").waitFor({ state: "detached" });
  }
  const focus = (name) =>
    p.waitForFunction(
      (label) => document.activeElement?.getAttribute("aria-label") === label,
      name,
    );
  await p.setViewportSize({ width: 1440, height: 920 });
  await setDate(date);
  await count("gratitudes", 0);
  await count("affirmations", 0);
  await lines("gratitudes").nth(2).click();
  await focus("Gratitude 3");
  await field("Gratitude 3").fill("Morning walks");
  await p.keyboard.press("Enter");
  await focus("Gratitude 4");
  await click("Cancel");
  await count("gratitudes", 0);
  await click("Edit Gratitude, 0 / 5");
  const joys = [
    "Sunday calls with Mum",
    "A warm kitchen",
    "Morning walks",
    "Quiet prayers",
    "Colour in the garden",
  ];
  for (const [i, joy] of joys.entries())
    await field("Gratitude " + (i + 1)).fill(joy);
  await audit();
  await write();
  await count("gratitudes", 5);
  await click("Edit I am affirmations, 0 / 5");
  const affirmations = [
    "I am worthy of rest",
    "capable of hard things",
    "I’m loved",
    "growing at my own pace",
    "I am enough",
  ];
  for (const [i, value] of affirmations.entries())
    await field("Affirmation " + (i + 1)).fill(value);
  await write();
  await count("affirmations", 5);
  assert.match(await lines("affirmations").nth(2).innerText(), /I am loved/);
  assert.doesNotMatch(await card("affirmations").innerText(), /I am I am/);
  await p.reload();
  await btn("Customize").waitFor();
  await setDate(date);
  await count("gratitudes", 5);
  await count("affirmations", 5);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(160);
  await p.screenshot({ path: "review/reflections.png" });
  await audit();
  await setDate("2027-03-12");
  await count("gratitudes", 0);
  await count("affirmations", 0);
  await setDate(date);
  await lines("gratitudes").nth(1).click();
  await field("Gratitude 2").fill("   ");
  await field("Gratitude 1").fill("  Porridge and honey  ");
  await write();
  await count("gratitudes", 4);
  await click("Customize");
  await click("Choose blocks");
  await p.getByRole("checkbox", { name: "Gratitude", exact: true }).uncheck();
  await save();
  await p.reload();
  await setDate(date);
  assert.equal(await card("gratitudes").count(), 0);
  await count("affirmations", 5);
  await click("Customize");
  await click("Show Gratitude");
  await save();
  await count("gratitudes", 4);
  assert.match(
    await lines("gratitudes").first().innerText(),
    /Porridge and honey/,
  );
  assert.match(await lines("gratitudes").nth(2).innerText(), /Morning walks/);
  await click("Elias");
  await count("gratitudes", 0);
  await count("affirmations", 0);
  await p.setViewportSize({ width: 390, height: 844 });
  await lines("affirmations").last().tap();
  await focus("Affirmation 5");
  await field("Affirmation 5").fill("patient with myself");
  await p.screenshot({ path: "review/reflection-editor.png" });
  await fits();
  await write();
  await count("affirmations", 1);
  await p.setViewportSize({ width: 320, height: 760 });
  await fits();
  await click("Us");
  await count("gratitudes", 0);
  await count("affirmations", 0);
  await click("Edit Gratitude, 0 / 5");
  await p.getByText(/Shared with both of you/).waitFor();
  await field("Gratitude 5").fill("Our time together");
  await fits();
  await write();
  await count("gratitudes", 1);
  await click("Edit I am affirmations, 0 / 5");
  await field("Affirmation 1").fill("listening with an open heart");
  await write();
  await count("affirmations", 1);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(120);
  await p.screenshot({ path: "review/shared-reflections.png" });
  await audit();
  await click("Customize");
  await click("Choose blocks");
  await p
    .getByRole("checkbox", { name: "I am affirmations", exact: true })
    .uncheck();
  await save();
  assert.equal(await card("affirmations").count(), 0);
  await click("Eliana");
  await count("gratitudes", 4);
  await count("affirmations", 5);
  assert.doesNotMatch(
    await card("gratitudes").innerText(),
    /Our time together/,
  );
  await click("Elias");
  await count("affirmations", 1);
  assert.match(
    await card("affirmations").innerText(),
    /I am patient with myself/,
  );
  await click("Us");
  await count("gratitudes", 1);
  assert.equal(await card("affirmations").count(), 0);
  await click("Customize");
  await click("Show I am affirmations");
  await save();
  assert.match(
    await card("affirmations").innerText(),
    /I am listening with an open heart/,
  );
  console.log(
    "Daily lists passed for both people and Us, including edits, dates, visibility, accessibility and persistence.",
  );
}
