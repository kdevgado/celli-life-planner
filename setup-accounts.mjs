// Terminal only. Never import from a browser component or expose a management token to Vite.
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import {
  check,
  client,
  profiles,
  result,
  verifyNewProject,
} from "./cloud-check.mjs";

const name = "Our Life 2027";
const origin = "https://celli-life-planner.netlify.app";
const statePath = ".env.planner-setup.local";
const inputPath = ".env.accounts.local";
const secret = () => randomBytes(32).toString("base64url") + "Aa9!";
const env = (path) =>
  existsSync(path) ? parseEnv(readFileSync(path, "utf8")) : {};
const readEmails = () => {
  const input = env(inputPath);
  const emails = [input.OUR_LIFE_ELIANA_EMAIL, input.OUR_LIFE_ELIAS_EMAIL].map(
    (x) => x?.trim().toLowerCase(),
  );
  check(
    emails.every((e) => /^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(e)) &&
      emails[0] !== emails[1],
    "Set two distinct email addresses in " + inputPath + ".",
  );
  return emails;
};
function writeState(ref, phase) {
  writeFileSync(
    statePath,
    "PLANNER_REF=" + ref + "\nPLANNER_PHASE=" + phase + "\n",
    { mode: 0o600 },
  );
}
function publicConfig(url, key) {
  check(
    key?.startsWith("sb_publishable_") && !/\s/.test(key),
    "Missing Supabase publishable key.",
  );
  const values = env(".env.local");
  if (
    values.VITE_SUPABASE_URL === url &&
    values.VITE_SUPABASE_PUBLISHABLE_KEY === key
  )
    return;
  check(
    !existsSync(".env.local"),
    "Existing .env.local preserved. Add this project’s public URL and publishable key there.",
  );
  writeFileSync(
    ".env.local",
    "VITE_SUPABASE_URL=" +
      url +
      "\nVITE_SUPABASE_PUBLISHABLE_KEY=" +
      key +
      "\n",
    { flag: "wx", mode: 0o600 },
  );
}
export async function hiddenToken() {
  if (process.env.SUPABASE_ACCESS_TOKEN)
    return process.env.SUPABASE_ACCESS_TOKEN;
  check(
    process.stdin.isTTY,
    "Run this command in the local VS Code terminal to authorise Supabase.",
  );
  console.log(
    "Create a short-lived personal access token on https://supabase.com/dashboard/account/tokens",
  );
  process.stdout.write(
    "Paste it privately here (input hidden) and press Enter. ",
  );
  const rl = createInterface({
    input: process.stdin,
    terminal: true,
    output: new Writable({
      write(_data, _encoding, done) {
        done();
      },
    }),
  });
  try {
    return (await rl.question("")).trim();
  } finally {
    rl.close();
    console.log();
  }
}
export function management(token) {
  check(
    /^sbp_[A-Za-z0-9_-]+$/.test(token),
    "A Supabase personal access token is required.",
  );
  return async (path, method = "GET", body) => {
    const response = await fetch("https://api.supabase.com/v1/" + path, {
      method,
      redirect: "error",
      signal: AbortSignal.timeout(60000),
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    check(
      response.ok,
      "Supabase " +
        method +
        " " +
        path.split("?")[0] +
        " returned HTTP " +
        response.status +
        ". Check access, capacity and project status before retrying.",
    );
    const raw = await response.text();
    return raw ? JSON.parse(raw) : null;
  };
}
export async function newFreeProject(api, preferredOrg) {
  const orgs = await api("organizations");
  const choices = [];
  for (const org of orgs) {
    if (preferredOrg && org.slug !== preferredOrg) continue;
    check(/^[\w-]+$/.test(org.slug), "Invalid organisation identifier.");
    const info = await api("organizations/" + org.slug);
    if (info.plan === "free") choices.push(org.slug);
  }
  check(
    choices.length,
    "Create or select a Free organisation in Supabase. A paid or unknown plan cannot be used.",
  );
  check(
    choices.length === 1,
    "Choose a Free organisation by setting OUR_LIFE_ORG to its slug in " +
      inputPath +
      ".",
  );
  const org = choices[0];
  const projects = await api("projects");
  check(
    !projects.some((p) => p.organization_slug === org && p.name === name),
    "An Our Life project already exists. Check it in Supabase before continuing. No project was changed.",
  );
  const regions = await api(
    "projects/available-regions?continent=OC&organization_slug=" + org,
  );
  const available = regions.all.specific.filter((r) => !r.status);
  const region =
    available.find(
      (r) => r.code === "ap-southeast-4" && /Melbourne/i.test(r.name),
    ) ?? available.find((r) => r.code === "ap-southeast-2");
  check(region, "No available Melbourne or Sydney region. No project created.");
  const verify = await api("organizations/" + org);
  check(verify.plan === "free", "This organisation is no longer on Free.");
  return api("projects", "POST", {
    name,
    organization_slug: org,
    db_pass: secret(),
    region_selection: { type: "specific", code: region.code },
  });
}
async function projectReady(api, ref) {
  for (let i = 0; i < 50; i++) {
    const project = await api("projects/" + ref);
    check(
      project.name === name &&
        project.ref === ref &&
        ["ap-southeast-2", "ap-southeast-4"].includes(project.region),
      "Project identity differs from the setup record.",
    );
    const org = await api("organizations/" + project.organization_slug);
    check(org.plan === "free", "Project organisation is not on the Free plan.");
    if (project.status === "ACTIVE_HEALTHY") return;
    await delay(6000);
  }
  throw Error("Supabase is still starting. Run setup again later to resume.");
}
async function checkFreshProject(admin, query, verify, remember, phase) {
  const accounts = [];
  try {
    const [initial] = await query(
      "select to_regclass('public.planners') is not null as installed,(select count(*)::int from auth.users) as users",
    );
    check(
      initial.users === 0,
      "Unexpected users on the pending project. Review the project in Supabase before resuming.",
    );
    if (initial.installed)
      check(
        phase === "checking",
        "An existing planner was found. Setup will not modify it.",
      );
    for (const profile of profiles) {
      const email = "test-" + randomUUID() + "@example.com",
        password = secret();
      const { user } = await result(
        admin.createUser({ email, password, email_confirm: true }),
        "Creating temporary accounts",
      );
      check(
        /^[a-f0-9-]{36}$/i.test(user.id),
        "Unexpected temporary account ID.",
      );
      accounts.push({ id: user.id, email, password });
    }
    if (!initial.installed) {
      const sql = readFileSync("setup.sql", "utf8")
        .replace("ELIANA_UUID", accounts[0].id)
        .replace("ELIAS_VALOR_UUID", accounts[1].id);
      await query(sql);
      remember("checking");
    } else {
      await query(
        "insert into public.members(id,name) values ($1::uuid,'Eliana'),($2::uuid,'Elias Valor')",
        accounts.map((u) => u.id),
      );
    }
    await verify(accounts);
  } finally {
    const removed = await Promise.allSettled(
      accounts.map((u) =>
        result(admin.deleteUser(u.id), "Removing temporary user"),
      ),
    );
    check(
      removed.every((r) => r.status === "fulfilled"),
      "Check temporary user cleanup in Supabase Authentication.",
    );
  }
  remember("verified");
}
async function linkMembers(admin, query, emails) {
  const codes = [];
  for (const [i, profile] of profiles.entries()) {
    const email = emails[i];
    const members = await query(
      "select m.id, lower(u.email) as email, u.email_confirmed_at from public.members m join auth.users u on m.id=u.id where m.name=$1",
      [profile.id],
    );
    const existing = members[0];
    check(
      !existing || existing.email === email,
      "A linked account differs from the local setup file. The existing member was preserved.",
    );
    if (existing?.email_confirmed_at) continue;
    const { user, properties } = await result(
      admin.generateLink({ type: "invite", email }),
      "Creating a private setup code for " + profile.firstName,
    );
    check(
      user.email.toLowerCase() === email &&
        (!existing || existing.id === user.id),
      "Invitation identity did not match.",
    );
    if (!existing)
      await query("insert into public.members(id,name) values ($1::uuid,$2)", [
        user.id,
        profile.id,
      ]);
    check(
      /^\d{6,10}$/.test(properties?.email_otp),
      "A setup code was not returned.",
    );
    codes.push({ name: profile.firstName, code: properties.email_otp });
  }
  return codes;
}

export async function provision(
  api,
  emails,
  { start, remember, ready, makeClient, validate, writePublic },
) {
  const ref = start.PLANNER_REF;
  check(/^[a-z]{20}$/.test(ref), "Check the local Supabase project reference.");
  const path = "projects/" + ref;
  const url = "https://" + ref + ".supabase.co";
  const phase = start.PLANNER_PHASE;
  check(
    ["created", "checking", "verified", "linked"].includes(phase),
    "Unknown setup stage.",
  );
  await ready(api, ref);
  const query = (query, parameters = []) =>
    api(
      path + "/database/query",
      "POST",
      parameters.length ? { query, parameters } : { query },
    );
  if (phase === "created") {
    await api(path + "/config/auth", "PATCH", {
      site_url: origin,
      disable_signup: true,
      external_email_enabled: true,
      external_anonymous_users_enabled: false,
      password_min_length: 12,
      mailer_otp_length: 8,
      mailer_otp_exp: 3600,
    });
  }
  const auth = await api(path + "/config/auth");
  check(
    auth.disable_signup === true &&
      auth.external_email_enabled === true &&
      !auth.external_anonymous_users_enabled,
    "Enable email sign-in and disable public signups and anonymous sign-in.",
  );
  const keys = await api(path + "/api-keys?reveal=true");
  const publishable = keys.find(
    (k) => k.type === "publishable" && k.api_key?.startsWith("sb_publishable_"),
  )?.api_key;
  const privateKey = keys.find(
    (k) => k.type === "secret" && k.api_key?.startsWith("sb_secret_"),
  )?.api_key;
  check(
    publishable && privateKey,
    "The new project requires publishable and secret API keys.",
  );
  const admin = makeClient(url, privateKey).auth.admin;
  if (phase === "created" || phase === "checking") {
    await checkFreshProject(
      admin,
      query,
      (users) => validate(url, publishable, users),
      remember,
      phase,
    );
  }
  const codes = await linkMembers(admin, query, emails);
  remember("linked");
  writePublic(url, publishable);
  return codes;
}
async function run() {
  const emails = readEmails();
  const state = env(statePath);
  if (process.argv.includes("--check")) {
    console.log(
      "Two separate account addresses are ready. Project stage:",
      state.PLANNER_PHASE || "awaiting authorisation",
    );
    return;
  }
  check(
    process.stdout.isTTY,
    "Use a private terminal so activation codes never go to a log.",
  );
  if (!state.PLANNER_REF)
    check(
      !existsSync(".env.local"),
      "Existing .env.local preserved. Check your current setup first.",
    );
  const api = management(await hiddenToken());
  if (state.PLANNER_REF) {
    console.log(
      "Resuming the existing Our Life 2027 project. No new project will be created.",
    );
  } else {
    const project = await newFreeProject(api, env(inputPath).OUR_LIFE_ORG);
    check(
      /^[a-z]{20}$/.test(project.ref),
      "Check the new project on your Supabase dashboard.",
    );
    writeState(project.ref, "created");
    console.log(
      "Free project created in",
      project.region,
      "· waiting for Supabase to start.",
    );
  }
  const start = env(statePath);
  const codes = await provision(api, emails, {
    start,
    remember: (phase) => writeState(start.PLANNER_REF, phase),
    ready: projectReady,
    makeClient: client,
    validate: (url, key, users) =>
      verifyNewProject(url, key, users, console.log),
    writePublic: publicConfig,
  });
  console.log(
    "Accounts linked. Public app settings saved. Restart Vite or rebuild the phone apps.",
  );
  if (codes.length) {
    console.log(
      "Private one-time codes, valid for one hour. Give each code only to its owner. No emails sent. Keep these lines out of chat and screenshots.",
    );
    for (const member of codes) console.log(member.name, member.code);
  }
  console.log(
    "Clear the terminal and revoke the temporary management token after setup.",
  );
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  run().catch((err) => {
    console.error("Setup paused.", err.message);
    process.exitCode = 1;
  });
}
