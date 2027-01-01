import React, { useState, useEffect, useRef } from "react";
import {
  Images,
  Upload,
  Shuffle,
  Plus,
  Smartphone,
  Sun,
  Footprints,
  Heart,
  Flower2,
  Music,
  BookOpen,
  Moon,
  RefreshCw,
} from "lucide-react";
import { canConnect, sourceFor, localDay, readPhone } from "./phone";
import { useDirectory } from "./Directory";
import { CollagePage, collagePages } from "./Collage";
import { upload, removePhoto } from "./data";

const moods = ["Low", "Tired", "Okay", "Good", "Great"];
const feelings = [
  "Calm",
  "Hopeful",
  "Grateful",
  "Excited",
  "Anxious",
  "Overwhelmed",
  "Lonely",
  "Frustrated",
];
const prompts = [
  "What would make today a little easier?",
  "What could you put down for today?",
  "What’s on your mind?",
  "What made you smile?",
  "What do you want to remember?",
];
function Face({ index }) {
  const mouth = [
    "M12 28Q20 19 28 28",
    "M15 26L25 27",
    "M14 26H26",
    "M13 24Q20 32 27 24",
    "M12 23Q20 36 28 23Z",
  ][index];
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="face">
      <circle
        cx="20"
        cy="20"
        r="18.5"
        stroke="currentColor"
        fill="var(--face)"
      />
      {index === 1 || index === 4 ? (
        <path
          d={
            index === 1
              ? "M10 16q3 4 6 0M24 16q3 4 6 0"
              : "M10 17q3-6 6 0M24 17q3-6 6 0"
          }
          stroke="currentColor"
          fill="none"
        />
      ) : (
        <g fill="currentColor">
          <ellipse cx="13" cy="16" rx="1.75" ry="2.4" />
          <ellipse cx="27" cy="16" rx="1.75" ry="2.4" />
        </g>
      )}
      <path
        d={mouth}
        fill={index === 4 ? "white" : "none"}
        stroke="currentColor"
        strokeLinecap="round"
      />
      <g fill="#db8a89" opacity=".48">
        <ellipse cx="10" cy="21" rx="3" ry="1.7" />
        <ellipse cx="30" cy="21" rx="3" ry="1.7" />
      </g>
    </svg>
  );
}
export function Mood({ log, record, day, week, days, pick }) {
  const selected = moods.indexOf(log.mood);
  const tags = log.feelings || [];
  const [note, draft] = useState(log.moodNote || "");
  useEffect(() => draft(log.moodNote || ""), [log.moodNote]);
  return (
    <div className="mood-body">
      <div className="mood-choices">
        {moods.map((m, i) => (
          <button
            key={m}
            aria-pressed={m === log.mood}
            onClick={() => record({ mood: m })}
          >
            <Face index={i} />
            {m}
          </button>
        ))}
      </div>
      {selected >= 0 && (
        <div className="mood-detail">
          <div className="feelings">
            {feelings.map((f) => (
              <button
                key={f}
                aria-pressed={tags.includes(f)}
                onClick={() =>
                  record({
                    feelings: tags.includes(f)
                      ? tags.filter((x) => x !== f)
                      : [...tags, f],
                  })
                }
              >
                {f}
              </button>
            ))}
          </div>
          <label>
            {prompts[selected]}
            <textarea
              rows={2}
              value={note}
              onChange={(e) => draft(e.target.value)}
              placeholder="A private note…"
            />
          </label>
          <div className="pair">
            <button
              onClick={() => {
                if (confirm("Clear this day’s mood, feelings and note?"))
                  record({ mood: "", feelings: [], moodNote: "" });
              }}
            >
              Clear check-in
            </button>
            <button
              className="primary"
              disabled={note === (log.moodNote || "")}
              onClick={() => record({ moodNote: note })}
            >
              {note === (log.moodNote || "") && note ? "Saved" : "Save note"}
            </button>
          </div>
        </div>
      )}
      <div className="mood-week" aria-label="This week">
        {week.map((dt, i) => {
          const m = days[dt]?.mood;
          return (
            <button
              key={dt}
              disabled={!dt.startsWith("2027")}
              aria-label={"View mood " + dt + (m ? ", " + m : "")}
              aria-pressed={dt === day}
              onClick={() => pick(dt)}
            >
              <span aria-hidden="true">{"MTWTFSS"[i]}</span>
              {moods.includes(m) ? <Face index={moods.indexOf(m)} /> : <i />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
export function Progress({ metrics }) {
  const percent = Math.round(
    metrics.reduce((sum, row) => sum + row.value, 0) / metrics.length,
  );
  return (
    <div className="orbit">
      <div>
        <svg aria-hidden="true" viewBox="0 0 160 160">
          {metrics.map(({ label, value, color }, i) => (
            <g
              key={label}
              transform="rotate(-90 80 80)"
              fill="none"
              strokeWidth="8"
              stroke={color}
            >
              <circle cx="80" cy="80" r={73 - i * 13} opacity=".16" />
              <circle
                cx="80"
                cy="80"
                r={73 - i * 13}
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - value}
                opacity={value ? 1 : 0}
              />
            </g>
          ))}
        </svg>
        <strong>{percent}%</strong>
      </div>
      <div>
        {metrics.map(({ label, value, color }) => (
          <div className="metric" key={label}>
            <span style={{ background: color }} />
            {label}
            <b>{value}%</b>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Steps({ space, d, commit, db, busy, accountId }) {
  const { provider, phone } = sourceFor(space);
  const native = canConnect(space);
  const key = "steps-enabled:" + accountId;
  const [enabled, enable] = useState(
    () => !!db && native && localStorage.getItem(key) === "yes",
  );
  const [error, warn] = useState(""),
    [loading, wait] = useState(false),
    [today, changeDate] = useState(localDay);
  const current = d.steps?.[today];
  const goal = d.stepGoal || 8000;
  const ratio = Math.min(100, Math.round(((current?.count || 0) * 100) / goal));
  const latest = useRef({ d, commit, busy, enabled });
  latest.current = { d, commit, busy, enabled };
  const active = useRef(false);
  const running = useRef(false);
  useEffect(() => {
    active.current = true;
    const update = () => changeDate(localDay());
    const t = setInterval(update, 30000);
    return () => {
      active.current = false;
      clearInterval(t);
    };
  }, []);
  async function sync(prompt) {
    if (
      running.current ||
      !db ||
      !native ||
      latest.current.busy ||
      document.hidden
    )
      return;
    running.current = true;
    wait(true);
    warn("");
    try {
      const total = await readPhone(space, prompt);
      if (!active.current || (!prompt && !latest.current.enabled)) return;
      const { commit, d, busy } = latest.current;
      if (busy) throw Error("Another save is in progress. Refresh your steps.");
      changeDate(total.date);
      if (prompt) {
        localStorage.setItem(key, "yes");
        enable(true);
      }
      const last = d.steps?.[total.date];
      if (prompt || total.count !== last?.count || last?.source !== provider)
        await commit({ steps: { ...d.steps, [total.date]: total } });
    } catch (e) {
      if (active.current) warn(e.message || "Could not read your steps.");
    } finally {
      running.current = false;
      if (active.current) wait(false);
    }
  }
  useEffect(() => {
    if (!enabled) return;
    const refresh = () => sync(false);
    refresh();
    const id = setInterval(refresh, 300000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled, today]);
  function disconnect() {
    localStorage.removeItem(key);
    enable(false);
    warn("");
  }
  return (
    <div className="steps">
      <div className="step-head">
        <Footprints />
        <strong>{current ? current.count.toLocaleString() : "—"}</strong>
        <span> / {goal.toLocaleString()}</span>
      </div>
      <div
        className="step-track"
        role="progressbar"
        aria-label="Step progress"
        aria-valuenow={ratio}
        aria-valuetext={
          current
            ? current.count + " of " + goal + " steps"
            : "No steps recorded"
        }
      >
        <div style={{ width: ratio + "%" }} />
      </div>
      <small>
        Today ·{" "}
        {new Date(today + "T12:00").toLocaleDateString("en-AU", {
          day: "numeric",
          month: "short",
        })}{" "}
        {current
          ? " · " +
            current.source +
            " · " +
            new Date(current.updated).toLocaleTimeString("en-AU", {
              hour: "numeric",
              minute: "2-digit",
            })
          : " · No count yet"}
      </small>
      {db && native ? (
        <div>
          <p>
            Read today’s steps from {provider} and save the total to your
            personal planner.{" "}
            <a href="/privacypolicy.html" target="_blank" rel="noreferrer">
              Step privacy
            </a>
          </p>
          <button disabled={loading} onClick={() => sync(!enabled)}>
            {enabled ? <RefreshCw /> : <Smartphone />}
            {loading
              ? "Reading…"
              : enabled
                ? "Sync now"
                : "Connect " + provider}
          </button>
          {enabled && (
            <button disabled={loading} onClick={disconnect}>
              Disconnect
            </button>
          )}
        </div>
      ) : (
        <small className="step-help">
          <Smartphone />
          {space === "Personal"
            ? "Sync from the signed-in iPhone or Android app."
            : provider + " sync needs the signed-in " + phone + " app."}{" "}
          {db
            ? "Synced totals will appear here."
            : "Demo entries stay in this browser."}
        </small>
      )}
      {error && <small role="alert">{error}</small>}
      <details>
        <summary>Enter steps or change goal</summary>
        <form
          key={today + ":" + goal}
          onSubmit={(e) => {
            e.preventDefault();
            const { count, target } = Object.fromEntries(
              new FormData(e.currentTarget),
            );
            const patch = { stepGoal: Number(target) };
            if (count !== "")
              patch.steps = {
                ...d.steps,
                [today]: {
                  source: "Manual",
                  date: today,
                  count: Number(count),
                  updated: new Date().toISOString(),
                },
              };
            const form = e.currentTarget;
            commit(patch).then((ok) => {
              if (ok) form.reset();
            });
          }}
        >
          <label>
            Today’s step total
            <input
              name="count"
              type="number"
              disabled={enabled}
              min="0"
              max="250000"
              placeholder="Leave unchanged"
            />
          </label>
          <label>
            Daily step goal
            <input
              name="target"
              type="number"
              min="1"
              max="250000"
              required
              defaultValue={goal}
            />
          </label>
          <button className="primary">Save steps</button>
        </form>
        {d.steps && Object.keys(d.steps).length > 0 && (
          <button
            onClick={() => {
              if (confirm("Remove all saved step totals from this space?")) {
                disconnect();
                commit({ steps: {} });
              }
            }}
          >
            Remove saved totals
          </button>
        )}
      </details>
    </div>
  );
}
const icons = [Heart, Sun, Flower2, Music, BookOpen, Moon];
export function VisionBoard({
  d,
  space,
  storageSpace,
  db,
  commit,
  day,
  edit,
  Photo,
}) {
  const { firstName } = useDirectory();
  const [progress, report] = useState("");
  const files = useRef(null);
  const settings = d.board || {};
  const title = settings.title || firstName(space) + "’s vision board";
  const entries = d.photos;
  const collage = settings.layout !== "squares";
  async function add(files) {
    if (!files.length) return;
    const added = [];
    const ok = await commit(async () => {
      for (const file of files) {
        report("Adding " + (added.length + 1) + " of " + files.length + "…");
        const path = await upload(db, storageSpace, file);
        added.push({
          id: crypto.randomUUID(),
          date: day,
          path,
          imported: true,
          title:
            file.name
              .replace(/\.[^.]+$/, "")
              .replaceAll(/[_-]+/g, " ")
              .trim() || "Vision " + (entries.length + added.length + 1),
        });
      }
      return { photos: [...entries, ...added] };
    });
    if (!ok)
      await Promise.allSettled(added.map((x) => removePhoto(db, x.path)));
    report(
      ok ? added.length + " added" : "Import failed. Try JPEG or PNG images.",
    );
  }
  return (
    <section className="vision card full">
      <header>
        <div>
          <small>MY 2027 · {entries.filter((x) => x.path).length} PHOTOS</small>
          <h2>{title}</h2>
        </div>
        <div className="board-buttons">
          {collage && entries.length > 1 && (
            <button
              onClick={() =>
                commit({
                  board: {
                    ...settings,
                    arrangement: (settings.arrangement || 0) + 1,
                  },
                })
              }
            >
              <Shuffle /> Rearrange
            </button>
          )}
          <button onClick={() => edit("photos")}>
            <Plus />
            Add vision
          </button>
          <button className="primary" onClick={() => files.current.click()}>
            <Upload />
            Add photos
          </button>
          <input
            type="file"
            aria-label="Import vision photos"
            hidden
            ref={files}
            multiple
            accept="image/*"
            onChange={(e) => {
              add([...e.target.files]);
              e.target.value = "";
            }}
          />
        </div>
      </header>
      <details>
        <summary>Personalise board</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            commit({
              board: {
                ...settings,
                ...Object.fromEntries(new FormData(e.target)),
              },
            });
          }}
        >
          <label>
            Board title
            <input
              name="title"
              maxLength={80}
              defaultValue={settings.title}
              placeholder={title}
            />
          </label>
          <label>
            Words to live by
            <input name="motto" maxLength={150} defaultValue={settings.motto} />
          </label>
          <label>
            Layout
            <select name="layout" defaultValue={settings.layout}>
              <option value="collage">Collage</option>
              <option value="squares">Gallery</option>
            </select>
          </label>
          <label>
            Collage captions
            <select name="captions" defaultValue={settings.captions}>
              <option value="written">Only captions I write</option>
              <option value="all">Include file names</option>
            </select>
          </label>
          <button className="primary">Save board</button>
        </form>
      </details>
      <small role="status">{progress}</small>
      {!entries.length ? (
        <button
          className="empty vision-start"
          onClick={() => files.current.click()}
        >
          <Images />
          Select several photos to create your collage.
          <small>Only photos you add to this space are included.</small>
        </button>
      ) : collage ? (
        <div className="mosaic collage">
          {collagePages(entries, settings.arrangement).map((items, i) => (
            <CollagePage
              key={i}
              page={i}
              entries={items}
              data={d}
              owner={firstName(space)}
              {...{ storageSpace, db, Photo, edit }}
            />
          ))}
          <small>
            Tap a picture to edit its caption. Find your collage in Print /
            Export → Vision collage.
          </small>
        </div>
      ) : (
        <div className="mosaic squares">
          {entries.map((x, i) => {
            const Icon = icons[i % icons.length];
            return (
              <button
                key={x.id}
                className="vision-tile"
                onClick={() => edit("photos", x)}
              >
                {x.path ? (
                  <Photo
                    captioned
                    item={x}
                    space={storageSpace}
                    db={db}
                    key={x.path}
                  />
                ) : (
                  <Icon />
                )}
                <span>{x.title}</span>
              </button>
            );
          })}
          <div className="vision-quote">
            <small>{firstName(space)} · 2027</small>
            {settings.motto ||
              d.plan.Identity ||
              d.plan.Values ||
              "My year, in pictures"}
          </div>
        </div>
      )}
    </section>
  );
}
