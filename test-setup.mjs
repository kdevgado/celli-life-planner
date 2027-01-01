import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { newFreeProject, provision } from "./setup-accounts.mjs";
import { prepareDatabase } from "./test-database.mjs";
const ref = "a".repeat(20);
const sydney = { name: "Oceania (Sydney)", code: "ap-southeast-2" };
const melbourne = { name: "Melbourne", code: "ap-southeast-4" };
let plan = "pro",
  regions = [sydney],
  existing = [],
  created = 0;
const api = async (path, method, body) => {
  if (path === "organizations") return [{ slug: "alpha" }];
  if (path === "organizations/alpha") return { plan };
  if (path.startsWith("projects/available-regions?"))
    return { all: { specific: regions } };
  if (path === "projects" && method === "POST") {
    created++;
    assert.equal(plan, "free");
    assert.equal(body.organization_slug, "alpha");
    return { ref, region: body.region_selection.code };
  }
  if (path === "projects") return existing;
  throw Error("Unexpected management request.");
};
await assert.rejects(newFreeProject(api), /paid or unknown/);
plan = "free";
existing = [{ name: "Our Life 2027", organization_slug: "alpha" }];
await assert.rejects(newFreeProject(api), /already exists/);
existing = [];
regions = [
  { ...sydney, status: "capacity" },
  { name: "Other", code: "us-east-1" },
];
await assert.rejects(newFreeProject(api), /No available/);
assert.equal(created, 0);
regions = [sydney];
assert.equal((await newFreeProject(api)).region, sydney.code);
regions.push(melbourne);
assert.equal((await newFreeProject(api)).region, melbourne.code);

const db = new PGlite();
try {
  await prepareDatabase(db);
  const sql = async (query, params) => (await db.query(query, params)).rows;
  let authSettings,
    invited = 0,
    activated = 0;
  const rows = async () => sql("select * from public.members order by name");
  const localApi = async (path, method, body) => {
    if (path.endsWith("/config/auth")) {
      if (method === "PATCH") {
        assert.equal(body.disable_signup, true);
        assert.equal(body.external_anonymous_users_enabled, false);
        authSettings = body;
      }
      return authSettings;
    }
    if (path.endsWith("/api-keys?reveal=true"))
      return [
        { type: "secret", api_key: "sb_secret_test" },
        { type: "publishable", api_key: "sb_publishable_test" },
      ];
    if (path.endsWith("/database/query")) {
      if (body.query.includes("create table public.planners"))
        return db.exec(body.query);
      return sql(body.query, body.parameters || []);
    }
    throw Error("Unexpected project request.");
  };
  const add = async (email) => {
    const [user] = await sql(
      "insert into auth.users values ($1,$2,null) on conflict (email) do update set email=excluded.email returning id,email",
      [randomUUID(), email],
    );
    return { data: { user } };
  };
  const admin = {
    createUser: ({ email }) => add(email),
    deleteUser: async (id) => ({
      data: await sql("delete from auth.users where id=$1", [id]),
    }),
    generateLink: async ({ email, type }) => {
      assert.equal(type, "invite");
      invited++;
      return {
        data: {
          ...(await add(email)).data,
          properties: { email_otp: String(invited).padStart(8, "0") },
        },
      };
    },
  };
  const start = { PLANNER_REF: ref, PLANNER_PHASE: "created" };
  const options = {
    start,
    ready: async () => {},
    remember: (phase) => (start.PLANNER_PHASE = phase),
    makeClient: (url, key) => {
      assert.equal(key, "sb_secret_test");
      return { auth: { admin } };
    },
    validate: async () => {
      throw Error("Isolation test failed");
    },
    writePublic: (url, key) => {
      assert.equal(key, "sb_publishable_test");
      activated++;
    },
  };
  const addresses = ["one@example.test", "two@example.test"];
  await assert.rejects(
    provision(localApi, addresses, options),
    /Isolation test failed/,
  );
  assert.equal(invited, 0);
  assert.equal(activated, 0);
  assert.equal(start.PLANNER_PHASE, "checking");
  assert.equal((await rows()).length, 0);
  options.validate = async (url, key, users) => {
    const members = await rows();
    assert.deepEqual(
      members.map((m) => m.id),
      users.map((u) => u.id),
    );
    assert.equal(key, "sb_publishable_test");
  };
  const codes = await provision(localApi, addresses, options);
  assert.equal(start.PLANNER_PHASE, "linked");
  assert.equal(invited, 2);
  assert.equal(activated, 1);
  assert.deepEqual(
    codes.map((x) => x.name),
    ["Eliana", "Elias"],
  );
  const linked = await rows();
  assert.equal(linked.length, 2);
  // A new invitation must preserve the membership and skip confirmed users.
  const replacements = await provision(localApi, addresses, options);
  assert.equal(invited, 4);
  assert.equal(replacements.length, 2);
  for (const [index, member] of replacements.entries()) {
    assert.equal(member.name, codes[index].name);
    assert.notEqual(member.code, codes[index].code);
  }
  assert.deepEqual(await rows(), linked);
  await sql("update auth.users set email_confirmed_at=now() where email=$1", [
    addresses[0],
  ]);
  const pending = await provision(localApi, addresses, options);
  assert.deepEqual(
    pending.map((x) => x.name),
    ["Elias"],
  );
  assert.equal(invited, 5);
  assert.deepEqual(await rows(), linked);
  await db.exec("update auth.users set email_confirmed_at=now()");
  assert.deepEqual(await provision(localApi, addresses, options), []);
  assert.equal(invited, 5);
  await assert.rejects(
    provision(localApi, [...addresses].reverse(), options),
    /differs/,
  );
  console.log(
    "Local setup tests passed. Free plan, region, existing project, safe retry, private invitation renewal, member links and no activation on failed checks.",
  );
} finally {
  await db.close();
}
