// Build a private, offline checklist. The only machine-specific value used in
// links is the existing project's public reference. No admin access is needed.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { pathToFileURL } from "node:url";

const read = (file) => readFileSync(file, "utf8");
const { VITE_SUPABASE_URL: url } = parseEnv(read(".env.local"));
const ref = /^https:\/\/([a-z]{20})\.supabase\.co\/?$/.exec(url)?.[1];
if (!ref)
  throw Error(
    "Check VITE_SUPABASE_URL in .env.local before building this guide.",
  );
const dashboard = "https://supabase.com/dashboard/project/" + ref;
const query = read("registration.sql")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;");
const html = read("registration-guide.html")
  .replaceAll("PROJECT_DASHBOARD", dashboard)
  .replace("REGISTRATION_QUERY", () => query);
mkdirSync("review", { recursive: true });
const file = resolve("review/registration-setup.html");
writeFileSync(file, html);
console.log(
  "Open this local guide in your browser. No Supabase changes were made.",
);
console.log(pathToFileURL(file).href);
