import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { receiveUpdate } from "./cloud-check.mjs";

// Use the locked Supabase clients and their real wire formats. Only the
// WebSocket and fetch transports are local fixtures. No project is contacted.
async function probe(mode) {
  let version = 12;
  let watching = false;
  let joins = 0,
    leaves = 0,
    writes = 0;
  let sendChange;
  const reports = [];
  class Transport {
    readyState = 0;
    bufferedAmount = 0;
    constructor() {
      queueMicrotask(() => {
        this.readyState = 1;
        this.onopen({});
      });
    }
    close() {
      this.readyState = 3;
      this.onclose?.({ code: 1000, wasClean: true });
    }
    send(raw) {
      const [join, ref, topic, event, payload] = JSON.parse(raw);
      const push = (type, data) =>
        queueMicrotask(() => {
          this.onmessage({
            data: JSON.stringify([join, ref, topic, type, data]),
          });
        });
      const reply = (response = {}, status = "ok") =>
        push("phx_reply", { status, response });
      if (event === "phx_leave") {
        leaves++;
        reply();
        return;
      }
      if (event !== "phx_join") return;
      joins++;
      const { postgres_changes_options: options, postgres_changes: changes } =
        payload.config;
      assert.equal(options.wait, true);
      assert.deepEqual(changes, [
        {
          schema: "public",
          table: "planners",
          event: "UPDATE",
          filter: "space=eq.Us",
        },
      ]);
      if (mode === "no join") return;
      if (mode === "disabled") {
        reply(
          { reason: "RealtimeDisabledForConfiguration: omitted payload" },
          "error",
        );
        return;
      }
      sendChange = (space, v) =>
        push("postgres_changes", {
          ids: [1],
          data: {
            schema: "public",
            table: "planners",
            type: "UPDATE",
            columns: [{ name: "version", type: "int8" }],
            record: { space, version: String(v) },
            old_record: { space },
          },
        });
      // Joining the socket alone must not start the write.
      setTimeout(() => {
        watching = true;
        reply({ postgres_changes: [{ ...changes[0], id: 1 }] });
        push("system", { extension: "postgres_changes", status: "ok" });
      }, 10);
    }
  }
  const db = (fetch) =>
    createClient("https://planner.invalid", "local-fixture", {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: { fetch },
      realtime: { transport: Transport },
    });
  const listener = db(() => {
    throw Error("The listener must receive a WebSocket update.");
  });
  const writer = db(async (url, init) => {
    const path = new URL(url);
    assert.equal(path.pathname, "/rest/v1/planners");
    assert.equal(path.searchParams.get("space"), "eq.Us");
    assert(watching);
    if (init.method === "PATCH") {
      assert.equal(path.searchParams.get("version"), "eq." + version);
      assert.deepEqual(JSON.parse(init.body), { version: version + 1 });
      version++;
      writes++;
      sendChange("Eliana", version);
      sendChange("Us", version - 1);
      if (mode === "normal" || (mode === "miss first" && writes === 2))
        sendChange("Us", version);
    }
    return Response.json({ version });
  });
  try {
    const test = receiveUpdate(listener, writer, {
      joinMs: mode === "no join" ? 80 : 1500,
      deliveryMs: 55,
      report: (message) => reports.push(message),
    });
    if (mode === "no join")
      await assert.rejects(test, /before the shared test write/);
    else if (mode === "disabled")
      await assert.rejects(test, /Realtime is disabled/);
    else if (mode === "lost")
      await assert.rejects(test, /did not deliver either/);
    else await test;
    assert.equal(joins, 1);
    assert.equal(
      writes,
      mode === "normal" ? 1 : mode === "disabled" || mode === "no join" ? 0 : 2,
    );
    assert.equal(reports.length, Number(writes === 2));
    assert.equal(listener.getChannels().length, 0);
    if (watching) assert.equal(leaves, 1);
  } finally {
    await listener.realtime.disconnect();
    await writer.realtime.disconnect();
  }
}
for (const mode of ["normal", "miss first", "lost", "disabled", "no join"])
  await probe(mode);
console.log(
  "Supabase client checks passed for delayed readiness, missed updates, wrong rows and versions, timeout, rejection and cleanup.",
);
