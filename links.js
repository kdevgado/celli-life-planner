import { Capacitor } from "@capacitor/core";

// Native WebViews have local origins that cannot open a public registration.
export function publicLink(hash = "") {
  const origin = Capacitor.isNativePlatform()
    ? import.meta.env.VITE_PLANNER_ORIGIN ||
      "https://celli-life-planner.netlify.app"
    : window.location.origin;
  return new URL("/" + hash, origin).href;
}
