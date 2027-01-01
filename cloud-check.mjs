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

async function signalled(promise, ms) {
  let timeout;
  try {
    return await Promise.race([
      promise.then(() => true),
      new Promise((resolve) => {
        timeout = setTimeout(() => resolve(false), ms);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

// A regular channel can join before Postgres is listening. Ask Realtime to
// hold SUBSCRIBED until it has registered this specific change subscription.
export async function receiveUpdate(
  listener,
  writer,
  { joinMs = 28000, deliveryMs = 8000, report = () => {} } = {},
) {
  const channel = listener.channel("check-" + randomUUID(), {
    config: { postgres_changes_options: { wait: true, timeout: 15000 } },
  });
  const ready = Promise.withResolvers();
  let expected, receipt, problem;
  function stop(reason) {
    // Never print raw error payloads, request details or session credentials.
    problem ??= new Error(reason);
    ready.resolve();
    receipt?.resolve();
  }
  try {
    channel
      .on("system", {}, (event) => {
        if (event.extension === "postgres_changes" && event.status === "error")
          stop(
            "Realtime could not register Postgres changes. Check the planners publication in Supabase.",
          );
      })
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "planners",
          filter: "space=eq.Us",
        },
        ({ new: row }) => {
          if (row?.space === "Us" && Number(row.version) === expected)
            receipt?.resolve();
        },
      )
      .subscribe((state, error) => {
        if (state === "SUBSCRIBED") ready.resolve();
        else if (/RealtimeDisabledForConfiguration/.test(error?.message))
          stop(
            "Realtime is disabled for the subscription. Check the planners publication in Supabase.",
          );
        else if (
          state === "TIMED_OUT" ||
          /PostgresChangesSubscribeTimeout/.test(error?.message)
        )
          stop(
            "Realtime timed out starting Postgres changes. Let the project finish starting, then resume setup.",
          );
        else if (state === "CLOSED" || state === "CHANNEL_ERROR")
          stop(
            "Realtime channel failed (" +
              state +
              "). Check the project's Realtime logs and WebSocket connection.",
          );
      });
    check(
      await signalled(ready.promise, joinMs),
      "Timed out connecting to Realtime before the shared test write.",
    );
    if (problem) throw problem;

    // An event may be missed on a new project. Keep the same listener and
    // test a fresh, version-guarded UPDATE. REST success alone never passes.
    for (let attempt = 0; attempt < 2; attempt++) {
      const row = await result(
        writer
          .from("planners")
          .select("version")
          .eq("space", "Us")
          .abortSignal(AbortSignal.timeout(15000))
          .single(),
        "Reading shared version",
      );
      if (problem) throw problem;
      expected = Number(row.version) + 1;
      check(
        Number.isSafeInteger(expected),
        "Unexpected shared planner version.",
      );
      receipt = Promise.withResolvers();
      const written = await result(
        writer
          .from("planners")
          .update({ version: expected })
          .eq("space", "Us")
          .eq("version", row.version)
          .select("version")
          .abortSignal(AbortSignal.timeout(15000))
          .single(),
        "Updating shared version",
      );
      check(
        Number(written.version) === expected,
        "Unexpected version after the shared test write.",
      );
      const received = await signalled(receipt.promise, deliveryMs);
      if (problem) throw problem;
      if (received) return;
      if (!attempt)
        report(
          "Shared change not received yet. Retrying on the same connection…",
        );
    }
    throw new Error(
      "Shared writes succeeded but Realtime did not deliver either update. Check the planners publication and Realtime logs in Supabase.",
    );
  } finally {
    await listener.removeChannel(channel);
  }
}

export async function verifyNewProject(
  url,
  publishable,
  accounts,
  report = () => {},
) {
  const clients = accounts.map(() => client(url, publishable));
  try {
    report("Checking private planner access with two temporary accounts…");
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
      report(
        "Checking album permissions and shared updates (" + (i + 1) + " of 2)…",
      );
      await probeStorage(db, clients[1 - i], profiles[i].id);
      await receiveUpdate(db, clients[1 - i], { report });
    }
  } finally {
    for (const db of clients) {
      await db.realtime.disconnect();
      await db.auth.signOut({ scope: "local" }).catch(() => {});
    }
  }
}
