import React, { useRef, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Flame,
  Flower2,
  Footprints,
  Heart,
  Leaf,
  Moon,
  Music,
  PenLine,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
} from "lucide-react";
import "./habits.css";

// These three IDs are the original keys in each day's log. Changing a name,
// its position or its visibility must never transfer marks to another habit.
const defaults = [
  { id: "0", label: "Prayer", icon: "Flame" },
  { id: "1", label: "Movement", icon: "Walk" },
  { id: "2", label: "Reading", icon: "Book" },
];
const icons = {
  Flame,
  Walk: Footprints,
  Book: BookOpen,
  Flower: Flower2,
  Heart,
  Sun,
  Leaf,
  Moon,
  Pen: PenLine,
  Music,
  Sparkles,
};
export function HabitIcon({ icon }) {
  const Icon = Object.hasOwn(icons, icon) ? icons[icon] : Flower2;
  return <Icon aria-hidden="true" />;
}
export const activeHabits = (saved = defaults) =>
  saved.filter((x) => !x.archived);

export function HabitEditor({ saved = defaults, busy, save, msg }) {
  const [rows, setRows] = useState(() => activeHabits(saved));
  const [archived, setArchived] = useState(() =>
    saved.filter((x) => x.archived),
  );
  const [error, warn] = useState("");
  const group = useRef(null);
  function focusRow(index) {
    requestAnimationFrame(() =>
      group.current?.querySelectorAll("input")[index]?.focus(),
    );
  }
  function change(next) {
    warn("");
    setRows(next);
  }
  function patch(id, values) {
    change(rows.map((row) => (row.id === id ? { ...row, ...values } : row)));
  }
  function move(index, delta) {
    const next = rows.slice();
    next.splice(index + delta, 0, ...next.splice(index, 1));
    change(next);
    focusRow(index + delta);
  }
  function append(row) {
    change([...rows, row]);
    focusRow(rows.length);
  }
  function archive(row) {
    const original = saved.find((x) => row.id === x.id);
    if (original) setArchived([...archived, { ...original, archived: true }]);
    change(rows.filter((x) => x.id !== row.id));
  }
  function submit(event) {
    event.preventDefault();
    const names = new Set();
    const cleaned = rows.map((row) => ({ ...row, label: row.label.trim() }));
    for (const [index, { label }] of cleaned.entries()) {
      const name = label.toLowerCase();
      if (!name || names.has(name)) {
        warn(
          name
            ? "Give each habit a different name."
            : "Give this habit a name.",
        );
        focusRow(index);
        return;
      }
      names.add(name);
    }
    save([...cleaned, ...archived]);
  }
  return (
    <form className="habit-editor" onSubmit={submit}>
      <h2 id="dialog-title">Edit habits</h2>
      <p>
        Choose an icon and a name for each habit. Your scene shows three at a
        time in this order.
      </p>
      <fieldset disabled={busy}>
        <div className="habit-list" ref={group}>
          {rows.map(({ id, label, icon }, index) => {
            const name = label.trim() || "habit " + (index + 1);
            const exists = saved.some((x) => x.id === id);
            return (
              <div className="habit-edit" key={id}>
                <div className="habit-icon">
                  <HabitIcon icon={icon} />
                  <ChevronDown />
                  <select
                    aria-label={"Icon for " + name}
                    value={icon}
                    onChange={(e) => patch(id, { icon: e.target.value })}
                  >
                    {Object.keys(icons).map((choice) => (
                      <option key={choice}>{choice}</option>
                    ))}
                  </select>
                </div>
                <input
                  aria-label={"Habit " + (index + 1) + " name"}
                  maxLength={24}
                  placeholder="Habit name"
                  value={label}
                  onChange={(e) => patch(id, { label: e.target.value })}
                />
                <div className="habit-order">
                  <button
                    type="button"
                    aria-label={"Move " + name + " up"}
                    disabled={!index}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    type="button"
                    aria-label={"Move " + name + " down"}
                    disabled={index === rows.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown />
                  </button>
                  <button
                    type="button"
                    title={exists ? "Archive habit" : "Remove new habit"}
                    aria-label={(exists ? "Archive " : "Remove ") + name}
                    onClick={() => archive(rows[index])}
                  >
                    <Archive />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <button
          className="habit-add"
          type="button"
          onClick={() =>
            append({ id: crypto.randomUUID(), label: "", icon: "Flower" })
          }
        >
          <Plus /> Add habit
        </button>
        <small>
          Renaming keeps your history. To start fresh, archive a habit and add a
          new one.
        </small>
        {!!archived.length && (
          <details className="habit-archive">
            <summary>Archived habits ({archived.length})</summary>
            {archived.map(({ id, icon, label }) => (
              <button
                type="button"
                key={id}
                aria-label={"Restore " + label}
                onClick={() => {
                  setArchived(archived.filter((x) => x.id !== id));
                  append({ id, icon, label });
                }}
              >
                <HabitIcon icon={icon} />
                {label}
                <RotateCcw /> Restore
              </button>
            ))}
          </details>
        )}
        {error && <p role="alert">{error}</p>}
        {msg}
        <header>
          <button className="primary">
            <Check /> {busy ? "Saving…" : "Save habits"}
          </button>
        </header>
      </fieldset>
    </form>
  );
}
