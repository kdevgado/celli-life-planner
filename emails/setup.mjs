// Terminal only. Change five presentation fields on the existing project.
// Do not send an email, touch recipients or patch the full Auth settings.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { pathToFileURL } from "node:url";
import { hiddenToken, management } from "../setup-accounts.mjs";
import { emailSettings } from "./templates.mjs";

export function projectRef(local, state) {
  const ref = /^https:\/\/([a-z]{20})\.supabase\.co\/?$/.exec(
    local.VITE_SUPABASE_URL,
  )?.[1];
  if (!ref || state.PLANNER_REF !== ref || state.PLANNER_PHASE !== "linked")
    throw Error(
      "Check the existing project in .env.local and .env.planner-setup.local. No settings were changed.",
    );
  return ref;
}

function saveBackup(previous) {
  mkdirSync("review", { recursive: true });
  const file = "review/email-appearance-before-" + Date.now() + ".json";
  writeFileSync(file, JSON.stringify(previous, null, 2), {
    flag: "wx",
    mode: 0o600,
  });
  console.log("Previous sender name and templates saved locally in", file);
}

export async function applyEmailSettings(api, ref, backup = saveBackup) {
  const path = "projects/" + ref + "/config/auth";
  const patch = emailSettings();
  const keys = Object.keys(patch);
  const matches = (cfg) => keys.every((k) => cfg[k] === patch[k]);
  const current = await api(path);
  if (matches(current)) return false;
  // A configuration response may include other sensitive settings. Never
  // log or write the response as a whole.
  backup(Object.fromEntries(keys.map((k) => [k, current[k] ?? null])));
  await api(path, "PATCH", patch);
  const saved = await api(path);
  if (!matches(saved))
    throw Error(
      "Some changes could not be verified. Check the sender name and both templates in Supabase.",
    );
  if (
    saved.smtp_admin_email !== current.smtp_admin_email ||
    saved.smtp_host !== current.smtp_host
  )
    throw Error(
      "The SMTP address or host changed during setup. Review SMTP settings in Supabase.",
    );
  return true;
}

async function run() {
  const env = (file) => parseEnv(readFileSync(file, "utf8"));
  const ref = projectRef(env(".env.local"), env(".env.planner-setup.local"));
  if (process.argv.includes("--check")) {
    console.log(
      "The two local project references match. No network requests made.",
    );
    return;
  }
  console.log(
    "Update the sender name, signup email and password email on the linked project. No emails will be sent.",
  );
  const api = management(await hiddenToken());
  try {
    const changed = await applyEmailSettings(api, ref);
    console.log(
      changed
        ? "Both templates and the sender name were updated and verified."
        : "The sender name and both templates already match.",
    );
  } finally {
    console.log("Revoke your temporary Supabase management token after setup.");
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  run().catch((e) => {
    console.error("Email setup paused.", e.message);
    process.exitCode = 1;
  });
}
