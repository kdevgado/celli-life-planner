import { get, set } from "idb-keyval";
import { partner, legacyPartner, updateLabels } from "./people";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const cloud = !!(url || key);
export async function connect() {
  if (!url?.startsWith("https://") || !key?.startsWith("sb_publishable_"))
    throw Error("Check Supabase URL and publishable key.");
  const { createClient } = await import("@supabase/supabase-js");
  return createClient(url, key);
}
export const blank = () => ({
  tasks: [],
  events: [],
  goals: [],
  photos: [],
  notes: {},
  days: {},
  plan: {},
  timer: null,
});
export async function read(db, space, account) {
  // Existing installations keep their original row and album prefix.
  let storageSpace = space;
  let row;
  if (db) {
    if (space === partner && account === legacyPartner) storageSpace = account;
    const { data, error } = await db
      .from("planners")
      .select("body,version")
      .eq("space", storageSpace)
      .single();
    if (error) throw error;
    row = data;
  } else {
    row = await get("life:" + space);
    if (!row && space === partner) {
      row = await get("life:" + legacyPartner);
      if (row) storageSpace = legacyPartner;
    }
    row ??= { body: blank(), version: 0 };
  }
  updateLabels(row.body);
  return { ...row, storageSpace };
}
export async function save(db, space, body, version) {
  const row = { body, version: version + 1 };
  if (!db) return set("life:" + space, row);
  const { data, error } = await db
    .from("planners")
    .update(row)
    .eq("space", space)
    .eq("version", version)
    .select("version");
  if (error) throw error;
  if (!data.length)
    throw Error("Newer changes are available. Reload before editing again.");
}
export async function upload(db, space, file) {
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas"),
    scale = Math.min(1, 1400 / Math.max(img.width, img.height));
  canvas.width = Math.max(1, img.width * scale);
  canvas.height = Math.max(1, img.height * scale);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  const path = space + "/" + crypto.randomUUID() + ".jpg";
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.83),
  );
  if (!blob) throw Error("Cannot read image.");
  if (db) {
    const { error } = await db.storage.from("albums").upload(path, blob);
    if (error) throw error;
  } else await set(path, blob);
  return path;
}
export async function photo(db, path) {
  if (!db) return get(path);
  const { data, error } = await db.storage.from("albums").download(path);
  if (error) throw error;
  return data;
}
