import React, { useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Flower2,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { useDirectory } from "./Directory";
import { pct } from "./workbook";
import "./goals.css";

const tones = ["Signature", "Honey", "Sage", "Lavender", "Peach"];
const complete = (g) => g.actions.length > 0 && g.actions.every((a) => a.done);
const short = (date) =>
  new Date(date + "T12:00").toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
  });
const dates = { min: "2027-01-01", max: "2027-12-31" };

export function GoalFields({ goal, actions, update, categories, position }) {
  function patch(i, data) {
    update(actions.map((a, j) => (i === j ? { ...a, ...data } : a)));
  }
  return (
    <>
      <div className="goal-fields">
        <label>
          Life area
          <select name="area" defaultValue={goal.area || ""}>
            <option value="">General</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Card colour
          <select
            name="tone"
            defaultValue={goal.tone || tones[position % tones.length]}
          >
            {tones.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <b>Lead actions</b>
      <small>Each step can have its own date.</small>
      {actions.map((a, i) => (
        <div className="action-editor" key={i}>
          <input
            aria-label={"Action " + (i + 1)}
            placeholder="Your next small step"
            value={a.title}
            onChange={(e) => patch(i, { title: e.target.value })}
          />
          <input
            type="date"
            {...dates}
            aria-label={"Action " + (i + 1) + " due date"}
            value={a.date || ""}
            onChange={(e) => patch(i, { date: e.target.value })}
          />
          <button
            type="button"
            aria-label={"Remove action " + (i + 1)}
            onClick={() => update(actions.filter((_, j) => j !== i))}
          >
            <X />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => update([...actions, { title: "", done: false }])}
      >
        <Plus />
        Add action
      </button>
    </>
  );
}

function GoalCard({ goal: g, position, day, shared, replace, edit }) {
  const { firstName } = useDirectory();
  const field = useRef(null);
  const [burst, celebrate] = useState(null);
  const done = g.actions.filter((a) => a.done).length;
  const progress = pct(g.actions.map((a) => a.done));
  const finished = complete(g);
  const tone = g.tone || tones[position % tones.length];
  const due = (dt) => (dt < day ? "due-before" : "");
  async function toggle(i) {
    const next = g.actions.map((a, j) =>
      j === i ? { ...a, done: !a.done } : a,
    );
    if (await replace("goals", { ...g, actions: next })) {
      celebrate(
        next[i].done ? { index: i, final: next.every((a) => a.done) } : null,
      );
    }
  }
  async function add(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const title = field.current.value.trim();
    if (!title) {
      field.current.focus();
      return;
    }
    const step = { title, done: false, date: form.elements.due.value };
    if (await replace("goals", { ...g, actions: [...g.actions, step] })) {
      form.reset();
      requestAnimationFrame(() =>
        field.current?.focus({ preventScroll: true }),
      );
    }
  }
  return (
    <article className="goal-note" aria-label={g.title} data-tone={tone}>
      <div className="note-head">
        <div className="note-meta">
          <span>
            {g.area || "Goal " + String(position + 1).padStart(2, "0")}
          </span>
          <span>·</span>
          <span>{g.period}</span>
          <button
            type="button"
            aria-label="Edit goal"
            title={"Edit " + g.title}
            onClick={() => edit("goals", g)}
          >
            <Pencil />
          </button>
        </div>
        <h2>{g.title}</h2>
        {g.reason && <p>{g.reason}</p>}
        <div
          role="progressbar"
          aria-label={g.title}
          aria-valuenow={progress}
          className="goal-meter"
        >
          <span style={{ width: progress + "%" }} />
        </div>
        <div className="goal-total">
          <span>
            {done} of {g.actions.length} steps
          </span>
          <strong aria-live="polite">
            {finished ? (
              <>
                <Trophy />
                Complete ·{" "}
              </>
            ) : null}
            {progress}%
          </strong>
        </div>
      </div>
      <div className="note-body">
        <div className="note-byline">
          {shared && <span>{firstName(g.owner)}</span>}
          <time dateTime={g.date} className={!finished ? due(g.date) : ""}>
            <CalendarDays />
            Due {short(g.date)}
          </time>
        </div>
        {g.actions.map((a, i) => (
          <label key={i} className="line goal-step">
            <input
              type="checkbox"
              aria-label={a.title}
              checked={!!a.done}
              onChange={() => toggle(i)}
            />
            <span className="step-box" aria-hidden="true">
              {a.done && <Check />}
            </span>
            <span className="goal-copy">
              <span className={a.done ? "done" : ""}>{a.title}</span>
              {a.date && (
                <time className={!a.done ? due(a.date) : ""} dateTime={a.date}>
                  Due {short(a.date)}
                </time>
              )}
            </span>
            {burst?.index === i && a.done && (
              <span
                className="goal-spark"
                aria-hidden="true"
                onAnimationEnd={() => celebrate(null)}
              >
                <Sparkles />
              </span>
            )}
          </label>
        ))}
        <form className="step-capture" onSubmit={add}>
          <input
            ref={field}
            required
            aria-label={"Next step for " + g.title}
            placeholder="Next small step…"
            autoComplete="off"
          />
          <div>
            <input
              name="due"
              type="date"
              {...dates}
              aria-label={"Next step due date for " + g.title}
            />
            <button title="Add step" aria-label={"Add step to " + g.title}>
              <Plus />
            </button>
          </div>
        </form>
        {g.steps?.some(Boolean) && (
          <details className="goal-milestones">
            <summary>
              Quarterly milestones
              <ChevronDown />
            </summary>
            {g.steps.map(
              (item, i) =>
                item && (
                  <p key={i}>
                    <b>Q{i + 1}</b>
                    {item}
                  </p>
                ),
            )}
          </details>
        )}
      </div>
      {burst?.final && finished && (
        <div aria-hidden="true" className="goal-confetti">
          {Array.from({ length: 14 }, (_, i) => (
            <i
              key={i}
              style={{
                "--tilt": ((i * 47) % 140) - 70 + "deg",
                "--shift": ((i * 29) % 90) + 4 + "%",
                "--delay": (i % 4) * 40 + "ms",
              }}
            />
          ))}
        </div>
      )}
    </article>
  );
}

export default function Goals({
  goals,
  day,
  shared,
  edit,
  replace,
  overview = false,
  view,
}) {
  const [filter, select] = useState("All");
  const canAdd = !shared || goals.length < 3;
  const completed = goals.filter(complete).length;
  const create = () => {
    select("All");
    edit("goals", { date: day.slice(0, 4) + "-12-31" });
  };
  const all = goals.map((goal, position) => ({ goal, position }));
  const visible = overview
    ? all.slice(0, 3)
    : all.filter(
        ({ goal }) =>
          filter === "All" || complete(goal) === (filter === "Complete"),
      );
  const add = (
    <button className="primary new-goal" onClick={create}>
      <Plus />
      Add a goal
    </button>
  );
  return (
    <section
      className={"goal-board full" + (overview ? " goal-preview" : "")}
      aria-label={shared ? "Shared goals" : "Personal goals"}
    >
      <div className="goal-toolbar">
        {overview ? (
          <h2>
            <Target />
            {shared ? "Shared goals" : "My goals"}
          </h2>
        ) : (
          <div className="goal-filters" role="group" aria-label="Filter goals">
            {["All", "Active", "Complete"].map((label) => (
              <button
                key={label}
                aria-pressed={filter === label}
                onClick={() => select(label)}
              >
                {label}
                <span>
                  {label === "All"
                    ? goals.length
                    : label === "Active"
                      ? goals.length - completed
                      : completed}
                </span>
              </button>
            ))}
          </div>
        )}
        {overview ? (
          <button className="view-goals" onClick={view}>
            View goals
            <ArrowUpRight />
          </button>
        ) : canAdd && goals.length > 0 ? (
          add
        ) : !canAdd ? (
          <small>3 of 3 shared goals</small>
        ) : null}
      </div>
      {goals.length === 0 ? (
        <div className="goal-blank">
          <div className="goal-emblem">
            <Flower2 />
          </div>
          <div>
            <h2>
              {shared
                ? "What would we love to do together?"
                : "What would you love to do this year?"}
            </h2>
            <p>
              Start with one goal. Add small steps and tick them off as you go.
            </p>
          </div>
          {add}
        </div>
      ) : visible.length === 0 ? (
        <p className="goal-no-match">
          {filter === "Active"
            ? "All your goals are complete."
            : "Your finished goals will appear here."}{" "}
          <button onClick={() => select("All")}>Show all goals</button>
        </p>
      ) : (
        <div className="goal-notes">
          {visible.map(({ goal, position }) => (
            <GoalCard
              key={goal.id}
              {...{ goal, position, day, shared, edit, replace }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
