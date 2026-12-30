// Runs ONLY on the new isolated project, before any real memberships are linked.
// A normal publishable client represents each of the two disposable users.
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { eliana, elias } from "./people.js";

export const profiles = [eliana, elias];
export const client = (url, key) =>
  createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
export function check(condition, message) {
  if (!condition) throw new Error(message);
}
export async function result(operation, label) {
  const { data, error } = await operation;
  check(
    !error,
    label +
      " failed" +
      (error?.status ? " (HTTP " + Number(error.status) + ")" : "") +
      ".",
  );
  return data;
}

async function probeStorage(a, b, key) {
  const album = a.storage.from("albums");
  // A tiny, disposable JPEG fixture. No personal files are read.
  const jpg = Buffer.from("/9j/4AAQSkZJRgABAQEASABIAAD/2Q==", "base64");
  const path = key + "/" + randomUUID() + ".jpg";
  const denied = key + "/" + randomUUID() + ".jpg";
  const shared = "Us/" + randomUUID() + ".jpg";
  const options = { contentType: "image/jpeg" };
  try {
    await result(album.upload(path, jpg, options), "Private storage upload");
    await result(album.download(path), "Private storage download");
    const other = b.storage.from("albums");
    check(
      (await other.download(path)).error,
      "A private download was visible to the partner.",
    );
    check(
      (await other.upload(denied, jpg, options)).error,
      "Another user could upload to a private album.",
    );
    await result(album.upload(shared, jpg, options), "Shared photo upload");
    await result(other.download(shared), "Shared photo download");
  } finally {
    await result(
      album.remove([path, denied, shared]),
      "Removing disposable photos",
    );
  }
}

async function receiveUpdate(listener, writer) {
  let notify, done;
  const update = new Promise((resolve) => {
    notify = resolve;
  });
  const ready = new Promise((resolve) => {
    done = resolve;
  });
  const channel = listener
    .channel("check-" + randomUUID())
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "planners",
        filter: "space=eq.Us",
      },
      ({ new: row }) => notify(row.version),
    )
    .subscribe((state) => {
      if (state === "SUBSCRIBED") done();
    });
  let timeout;
  try {
    await Promise.race([
      new Promise((_, reject) => {
        timeout = setTimeout(
          () =>
            reject(new Error("Timed out checking shared Realtime delivery.")),
          30000,
        );
      }),
      (async () => {
        await ready;
        const row = await result(
          writer.from("planners").select("version").eq("space", "Us").single(),
          "Reading shared version",
        );
        const version = row.version + 1;
        await result(
          writer
            .from("planners")
            .update({ version })
            .eq("space", "Us")
            .eq("version", row.version)
            .select("version")
            .single(),
          "Updating shared version",
        );
        check((await update) === version, "Shared update was not delivered.");
      })(),
    ]);
  } finally {
    clearTimeout(timeout);
    await listener.removeChannel(channel);
  }
}

export async function verifyNewProject(url, publishable, accounts) {
  const clients = accounts.map(() => client(url, publishable));
  try {
    for (const [i, db] of clients.entries()) {
      const { email, password } = accounts[i];
      await result(
        db.auth.signInWithPassword({ email, password }),
        "Disposable sign-in",
      );
      const rows = await result(
        db.from("planners").select("space,version"),
        "Planner access",
      );
      const personal = rows.find((x) => x.space === profiles[i].id);
      check(
        rows.length === 2 && personal && rows.some((x) => x.space === "Us"),
        "Unexpected access to planner rows.",
      );
      const blocked = await result(
        db
          .from("planners")
          .update({ version: 1 })
          .eq("space", profiles[1 - i].id)
          .select("space"),
        "Partner isolation check",
      );
      check(blocked.length === 0, "A partner planner could be updated.");
      await result(
        db
          .from("planners")
          .update({ version: personal.version + 1 })
          .eq("space", personal.space)
          .eq("version", personal.version)
          .select("space")
          .single(),
        "Own planner update",
      );
    }
    for (const [i, db] of clients.entries()) {
      await probeStorage(db, clients[1 - i], profiles[i].id);
      await receiveUpdate(db, clients[1 - i]);
    }
  } finally {
    for (const db of clients)
      await db.auth.signOut({ scope: "local" }).catch(() => {});
  }
}
