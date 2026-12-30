// Disposable PostgreSQL. Simulate only the Supabase schemas and authenticated
// subject for SQL-level checks. Live Auth, Storage HTTP and Realtime need a
// separate end-to-end check against the configured Supabase project.
import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { eliana, elias } from "./people.js";

const db = new PGlite();
const first = randomUUID(),
  second = randomUUID(),
  outsider = randomUUID();
const setup = readFileSync("setup.sql", "utf8")
  .replace("ELIANA_UUID", first)
  .replace("ELIAS_VALOR_UUID", second);
const publish = readFileSync("enable-realtime.sql", "utf8");
const rows = async (sql, values = []) => (await db.query(sql, values)).rows;
const noPermission = async (sql, values = []) =>
  assert.rejects(rows(sql, values), { code: "42501" });
try {
  await db.exec(`
 create role anon;
 create role authenticated;
 create schema auth;
 create schema storage;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${first}'),('${second}'),('${outsider}');
 create function auth.uid() returns uuid language sql stable as $$
   select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
 $$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(bucket_id text references storage.buckets, name text);
 alter table storage.objects enable row level security;
 create function storage.foldername(path text) returns text[] language sql immutable as $$
   select (string_to_array(path, '/'))[1:array_length(string_to_array(path,'/'),1)-1]
 $$;
 grant usage on schema auth,storage to authenticated,anon;
 grant select,insert,delete,update on storage.objects to authenticated,anon;
 create publication supabase_realtime;
 `);
  await db.exec(setup);
  const pubSql =
    "select tablename from pg_publication_tables where pubname='supabase_realtime' and schemaname='public'";
  const publication = [{ tablename: "planners" }];
  assert.deepEqual(await rows(pubSql), publication);
  await db.exec(
    "alter publication supabase_realtime drop table public.planners",
  );
  await db.exec(publish);
  await db.exec(publish);
  assert.deepEqual(await rows(pubSql), publication);
  assert.deepEqual(
    await rows("select public from storage.buckets where id='albums'"),
    [{ public: false }],
  );
  for (const space of [eliana.id, elias.id, "Us"]) {
    await rows("insert into storage.objects values ('albums',$1)", [
      space + "/test.jpg",
    ]);
  }
  const visible = "select space from public.planners order by space";
  const photos = "select name from storage.objects order by name";
  await db.exec("set role anon");
  await noPermission(visible);
  assert.deepEqual(await rows(photos), []);
  await db.exec("reset role; set role authenticated");
  for (const [id, owner, partner] of [
    [first, eliana.id, elias.id],
    [second, elias.id, eliana.id],
  ]) {
    await rows("select set_config('request.jwt.claim.sub',$1,false)", [id]);
    assert.deepEqual(await rows("select name from public.members"), [
      { name: owner },
    ]);
    assert.deepEqual(await rows(visible), [{ space: owner }, { space: "Us" }]);
    const write =
      "update public.planners set body=jsonb_set(body,'{marker}',to_jsonb($1::text)), version=version+1 where space=$2 returning space";
    assert.deepEqual(await rows(write, [owner, partner]), []);
    assert.deepEqual(await rows(write, [owner, owner]), [{ space: owner }]);
    assert.deepEqual(await rows(write, [owner, "Us"]), [{ space: "Us" }]);
    assert.deepEqual(
      await rows(
        "update public.planners set version=1 where version=0 and space=$1 returning space",
        [owner],
      ),
      [],
    );
    await noPermission("update public.planners set space='x' where space=$1", [
      owner,
    ]);
    assert.deepEqual(await rows(photos), [
      { name: owner + "/test.jpg" },
      { name: "Us/test.jpg" },
    ]);
    await noPermission("insert into storage.objects values ('albums',$1)", [
      partner + "/private.jpg",
    ]);
    assert.deepEqual(
      await rows("delete from storage.objects where name=$1 returning name", [
        partner + "/test.jpg",
      ]),
      [],
    );
    for (const permitted of [owner, "Us"]) {
      const path = permitted + "/new.jpg";
      assert.deepEqual(
        await rows(
          "insert into storage.objects values ('albums',$1) returning name",
          [path],
        ),
        [{ name: path }],
      );
      assert.deepEqual(
        await rows("delete from storage.objects where name=$1 returning name", [
          path,
        ]),
        [{ name: path }],
      );
    }
    console.log("Local RLS passed for", owner);
  }
  await rows("select set_config('request.jwt.claim.sub',$1,false)", [outsider]);
  assert.deepEqual(await rows(visible), []);
  assert.deepEqual(await rows(photos), []);
  await noPermission(
    "insert into storage.objects values ('albums','Us/test.jpg')",
  );
  console.log(
    "Local publication, anonymous and unlinked account checks passed",
  );
} finally {
  await db.close();
}
