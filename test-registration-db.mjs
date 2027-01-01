import { readFile } from "node:fs/promises";
import { prepareDatabase } from "./test-database.mjs";

export const identity = (i) =>
  "40000000-0000-4000-8000-" + String(i).padStart(12, "0");
export const email = (i) => "member" + i + "@example.com";
export const migrate = async (db) =>
  db.exec(await readFile("registration.sql", "utf8"));
export async function seed(db) {
  await prepareDatabase(db);
  await db.exec(
    "alter table auth.users add column raw_user_meta_data jsonb default '{}'",
  );
  for (let i = 1; i <= 7; i++) {
    await db.query(
      "insert into auth.users values($1,$2,case when $3::int=7 then null else now() end,$4)",
      [
        identity(i),
        email(i),
        i,
        JSON.stringify({
          first_name: [
            "",
            "Eliana",
            "Elias",
            "Rosa",
            "Jay",
            "Lia",
            "Cam",
            "Kai",
          ][i],
          last_name: "Lee",
          theme: i === 4 ? "cyan" : "other",
          shared_space: "Us",
          seat: 2,
          personal_space: "Eliana",
          email: email(3),
        }),
      ],
    );
  }
  await db.exec(
    (await readFile("setup.sql", "utf8"))
      .replace("ELIANA_UUID", identity(1))
      .replace("ELIAS_VALOR_UUID", identity(2)),
  );
  await migrate(db);
}
export async function asUser(db, i) {
  await db.exec("set role authenticated");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
    identity(i),
  ]);
}
