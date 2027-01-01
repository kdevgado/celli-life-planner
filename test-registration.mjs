import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { seed, email, asUser, migrate } from "./test-registration-db.mjs";
const db = new PGlite();
const as = (i) => asUser(db, i);
const rows = async (sql, ...params) => (await db.query(sql, params)).rows;
const rpc = async (sql, ...params) =>
  (await rows("select public." + sql + " as result", ...params))[0].result;
const open = () => rpc("open_planner()");
const invite = (address) => rpc("invite_partner($1)", address);
const respond = (id, choice) => rpc("respond_to_invite($1,$2)", id, choice);
const visible = async (...expected) =>
  assert.deepEqual(
    (await rows("select space from public.planners"))
      .map((p) => p.space)
      .sort(),
    expected.sort(),
  );
const photo = (path) =>
  rows(
    "insert into storage.objects values ('albums',$1)",
    path + "/sample.jpg",
  );
const write = (space, value) =>
  rows(
    "update public.planners set version=version+1, body=jsonb_set(body,'{notes,test}',to_jsonb($2::text)) where space=$1 returning version",
    space,
    value,
  );
const deny = (promise) => assert.rejects(promise, { code: "42501" });

try {
  await seed(db);
  await migrate(db);
  await db.exec("set role anon");
  await deny(open());
  await deny(rows("select * from public.planner_accounts"));
  await as(1);
  await visible("Eliana", "Us");
  await deny(open());
  await write("Us", "original");
  await photo("Us");
  await as(7);
  await deny(open());
  await deny(invite(email(3)));
  await visible();
  await as(3);
  const a = await open();
  assert.deepEqual(a.people, [{ first: "Rosa", last: "Lee" }]);
  assert.equal(a.theme, "blush");
  assert.equal(a.seat, 1);
  assert.equal(a.shared, null);
  await visible(a.personal);
  await deny(rows("update public.planner_accounts set shared_space='Us'"));
  await deny(rows("select * from public.planner_invitations"));
  await deny(rows("insert into public.planners(space) values ('other')"));
  assert.deepEqual(await write("Us", "invalid"), []);
  await deny(photo("Eliana"));
  await deny(photo("Us"));
  await write(a.personal, "private");
  await photo(a.personal);
  for (const invalid of [null, "", "x", email(3).toUpperCase()])
    await assert.rejects(invite(invalid), { code: "22023" });
  const cancelled = (await invite("  " + email(4).toUpperCase() + "  "))
    .outgoing;
  assert.equal(cancelled.email, email(4));
  await deny(respond(cancelled.id, "accept"));
  await as(5);
  const c = await open();
  assert.deepEqual(c.incoming, []);
  for (const action of ["cancel", "accept", "decline"])
    await deny(respond(cancelled.id, action));
  await as(3);
  await respond(cancelled.id, "cancel");
  await as(4);
  const b = await open();
  assert.equal(b.theme, "cyan");
  await deny(respond(cancelled.id, "accept"));
  await as(3);
  const declined = (await invite(email(4))).outgoing;
  await as(4);
  await respond(declined.id, "decline");
  await as(3);
  assert.equal((await open()).outgoing, null);
  const expired = (await invite(email(4))).outgoing;
  await db.exec(
    "reset role; update public.planner_invitations set expires_at=now()-interval '1 day'",
  );
  await as(4);
  assert.deepEqual((await open()).incoming, []);
  await deny(respond(expired.id, "accept"));
  await as(5);
  await invite(email(4));
  await as(3);
  const pending = (await invite(email(4))).outgoing;
  await as(4);
  assert.equal((await open()).incoming.length, 2);
  await visible(b.personal);
  await deny(photo(a.personal));
  const pair = await respond(pending.id, "accept");
  assert.match(pair.shared, /^pair-/);
  assert.equal(pair.seat, 2);
  assert.deepEqual(
    pair.people.map((p) => p.first),
    ["Rosa", "Jay"],
  );
  await deny(respond(pending.id, "accept"));
  await deny(invite(email(5)));
  await visible(b.personal, pair.shared);
  assert.deepEqual(await write(a.personal, "invalid"), []);
  assert.equal((await write(pair.shared, "ours")).length, 1);
  await photo(pair.shared);
  assert.deepEqual(await rows("select name from storage.objects"), [
    { name: pair.shared + "/sample.jpg" },
  ]);
  await as(3);
  assert.equal((await open()).shared, pair.shared);
  await visible(a.personal, pair.shared);
  assert.equal((await rows("select * from public.planner_accounts")).length, 1);
  assert.equal((await rows("select * from storage.objects")).length, 2);
  assert.equal(
    (
      await rows("select body from public.planners where space=$1", pair.shared)
    )[0].body.notes.test,
    "ours",
  );
  await as(5);
  assert.equal((await open()).outgoing, null);
  const second = (await invite(email(6))).outgoing;
  await as(6);
  const d = await open();
  const other = await respond(second.id, "accept");
  assert.notEqual(pair.shared, other.shared);
  await visible(d.personal, other.shared);
  await deny(photo(pair.shared));
  assert.deepEqual(
    await rows("delete from storage.objects returning name"),
    [],
  );
  assert.deepEqual(await write(pair.shared, "invalid"), []);
  await photo(other.shared);
  await as(5);
  await visible(c.personal, other.shared);
  assert.deepEqual(await rows("select name from storage.objects"), [
    { name: other.shared + "/sample.jpg" },
  ]);
  await db.exec("reset role");
  await migrate(db);
  await as(3);
  await visible(a.personal, pair.shared);
  assert.equal(
    (
      await rows("select body from public.planners where space=$1", a.personal)
    )[0].body.notes.test,
    "private",
  );
  await as(2);
  await visible("Elias Valor", "Us");
  assert.deepEqual(await rows("select name from storage.objects"), [
    { name: "Us/sample.jpg" },
  ]);
  assert.equal(
    (await rows("select body from public.planners where space='Us'"))[0].body
      .notes.test,
    "original",
  );
  console.log(
    "Verified private planners, consent, expiry, two isolated new couples, original accounts, album permissions and safe re-application.",
  );
} catch (error) {
  console.error(
    error.message,
    error.code,
    error.where,
    error.stack?.slice(-460),
  );
  process.exitCode = 1;
} finally {
  await db.close();
}
