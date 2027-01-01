import { Capacitor } from "@capacitor/core";
import { eliana } from "./people.js";
export function sourceFor(space) {
  return space === eliana.id ||
    (space === "Personal" && Capacitor.getPlatform() === "ios")
    ? { platform: "ios", provider: "Apple Health", phone: "iPhone" }
    : { platform: "android", provider: "Health Connect", phone: "Android" };
}
export function canConnect(space) {
  return Capacitor.getPlatform() === sourceFor(space).platform;
}
export function localDay(now = new Date()) {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
export async function dailyTotal(health, platform, prompt, now = new Date()) {
  const { available } = await health.isAvailable();
  if (!available) throw Error("Health data is unavailable on this device.");
  const options = { read: ["steps"], write: [] };
  const permission = prompt
    ? await health.requestAuthorization(options)
    : await health.checkAuthorization(options);
  if (platform === "android" && !permission.readAuthorized.includes("steps"))
    throw Error("Allow read access to steps in Health Connect.");
  const midnight = new Date(now);
  midnight.setHours(0, 0, 0, 0);
  const { samples } = await health.queryAggregated({
    dataType: "steps",
    aggregation: "sum",
    bucket: "day",
    startDate: midnight.toISOString(),
    endDate: now.toISOString(),
  });
  // HealthKit can return an empty result when reading is declined. Never
  // replace a saved count with an assumed zero.
  if (
    !samples?.length ||
    samples.some((s) => !Number.isFinite(s.value) || s.value < 0)
  )
    throw Error(
      "No step total returned. Check today's activity and step permissions.",
    );
  return {
    date: localDay(now),
    count: Math.round(samples.reduce((sum, s) => sum + s.value, 0)),
    updated: now.toISOString(),
  };
}
export async function readPhone(space, prompt) {
  if (!canConnect(space))
    throw Error("Open the installed mobile app on your phone.");
  const { Health } = await import("@capgo/capacitor-health");
  const { platform, provider } = sourceFor(space);
  return { ...(await dailyTotal(Health, platform, prompt)), source: provider };
}
