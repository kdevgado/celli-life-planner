import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Mood, Steps, Progress, VisionBoard } from "./Personal";
import Login from "./Login";
import Partners from "./Partners";
import { DirectoryProvider, useDirectory, resolveAccount } from "./Directory";
import Goals, { GoalFields } from "./Goals";
import Weather from "./Weather";
import { OverviewGrid, overviewLayout } from "./Overview";
import { reflectionBlocks, ReflectionEditor } from "./DailyReflections";
import { prepareSounds } from "./layoutSounds";
import { saveCheck } from "./habitSounds";
import { activeHabits, HabitIcon, HabitEditor } from "./Habits";

import {
  cloud,
  connect,
  read,
  save,
  photo,
  upload,
  watchPlanner,
  removePhoto,
} from "./data";
import {
  Heart,
  Sparkles,
  LayoutDashboard,
  SlidersHorizontal,
  CloudSun,
  NotebookPen,
  Compass,
  Check,
  CalendarDays,
  Target,
  Flower2,
  Printer,
  Plus,
  ChevronLeft,
  ChevronRight,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Pencil,
  X,
  Images,
  Map,
  Leaf,
  Menu,
  CheckCircle2,
  BookOpen,
  Footprints,
  Smile,
  Sunrise,
  Sprout,
} from "lucide-react";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "./style.css";
import { Welcome, Connection, DateIdeas, Balance, Highlights } from "./Moments";
import {
  rituals,
  pictures,
  monthNames as months,
  pct as rate,
} from "./workbook";
import PrintBook from "./PrintBook";
import "./personal.css";
import { Scenery, SceneEditor } from "./Scenes";
import "./scenes.css";
import "./interactions.css";
import { partner, accountKey, eliana } from "./people";

const iso = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const first = "2027-01-01",
  last = "2027-12-31",
  inside = (d) => d >= first && d <= last;
const current = () =>
  inside(iso(new Date())) ? iso(new Date()) : "2027-01-04";
const date = (d) => new Date(d + "T12:00:00"),
  shift = (d, n) => {
    let x = date(d);
    x.setDate(x.getDate() + n);
    return iso(x);
  };
const fmt = (d, options = { day: "numeric", month: "short" }) =>
  date(d).toLocaleDateString("en-AU", options);
const range = (n) => Array.from({ length: n }, (_, i) => i);

const uid = () => crypto.randomUUID();
const quarter = (d) => Math.floor(date(d).getMonth() / 3) + 1;
const labels = {
  tasks: "task",
  events: "event",
  goals: "goal",
  photos: "memory",
};

function App() {
  const [db, setDb] = useState(null),
    [user, setUser] = useState(cloud ? null : { name: "demo" }),
    [msg, status] = useState(cloud ? "Connecting…" : "");
  useEffect(() => {
    if (!cloud) return;
    let sub,
      recoveryFor,
      activeUser,
      generation = 0;
    const callback = new URLSearchParams(window.location.hash.slice(1));
    const recovering =
      callback.get("type") === "recovery" && callback.has("access_token");
    const expired = callback.has("error_code");
    connect()
      .then((client) => {
        setDb(client);
        sub = client.auth.onAuthStateChange((event, s) => {
          if (s && activeUser === s.user.id && event === "TOKEN_REFRESHED")
            return;
          const started = ++generation;
          if (activeUser !== s?.user.id) {
            activeUser = s?.user.id;
            setUser(null);
            status(s ? "Opening your planner…" : "");
          }
          if (!s) {
            recoveryFor = null;
            status(
              expired && event === "INITIAL_SESSION"
                ? "This email link has expired or is invalid. Request a fresh link."
                : "",
            );
            return;
          }
          if (
            event === "PASSWORD_RECOVERY" ||
            (event === "INITIAL_SESSION" && recovering)
          )
            recoveryFor = s.user.id;
          if (event === "USER_UPDATED") recoveryFor = null;
          if (recoveryFor === s.user.id) {
            setUser({ id: s.user.id, recoveryEmail: s.user.email });
            status("");
            return;
          }

          setTimeout(async () => {
            try {
              const account = await resolveAccount(client, s.user.id);
              if (started !== generation || activeUser !== account.id) return;
              setUser(account);
              status("");
            } catch (e) {
              if (started !== generation) return;
              setUser(null);
              status(
                e?.code === "PGRST202"
                  ? "Account unavailable. Registration hasn’t been enabled on this planner yet."
                  : "Account unavailable. Confirm your email, then sign in again. If this continues, check your connection.",
              );
            }
          }, 0);
        }).data.subscription;
      })
      .catch((e) => status(e.message));
    return () => {
      generation++;
      sub?.unsubscribe();
    };
  }, []);
  if (!user || user.recoveryEmail)
    return (
      <Login
        key={user?.id ?? "login"}
        recoveryEmail={user?.recoveryEmail}
        {...{ db, msg, status }}
      />
    );
  return (
    <DirectoryProvider key={user.id ?? "demo"} db={db} user={user}>
      <Planner db={db} user={user.name} accountId={user.id} />
    </DirectoryProvider>
  );
}
function Photo({ db, item, space, captioned = false }) {
  const [src, set] = useState(null);
  useEffect(() => {
    let active = true,
      url;
    if (item.path?.split("/")[0] !== space) {
      set("");
      return;
    }
    photo(db, item.path)
      .then((blob) => {
        if (active) set(blob ? (url = URL.createObjectURL(blob)) : "");
      })
      .catch(() => {
        if (active) set("");
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [item.path, db, space]);
  return src ? (
    <img src={src} alt={captioned ? "" : item.title} />
  ) : src === null ? (
    <small data-loading-photo>Loading photo…</small>
  ) : (
    <small>Photo unavailable</small>
  );
}
function Ring({ value, label, color }) {
  return (
    <div className="ring" style={{ "--ink": color }}>
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" />
        <circle
          cx="40"
          cy="40"
          r="34"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - value}
        />
      </svg>
      <strong>{value}%</strong>
      <span>{label}</span>
    </div>
  );
}
const sessionSeconds = 25 * 60;
// A fixed trail shows the elapsed fraction, independent of the moving waves.
const trailY = (x) =>
  25 + 7 * Math.sin((x * Math.PI) / 72) - 4 * Math.cos((x * Math.PI) / 36);
const trail = range(145)
  .map((i) => [i * 2, trailY(i * 2)].join(","))
  .join(" ");
function FocusTrail({ left, active }) {
  const elapsed = Math.max(0, Math.min(sessionSeconds, sessionSeconds - left));
  const fraction = elapsed / sessionSeconds;
  const x = 288 * fraction;
  return (
    <div
      className={"focus-trail" + (active ? " running" : "")}
      role="progressbar"
      aria-label="Focus session"
      aria-valuemin={0}
      aria-valuemax={sessionSeconds}
      aria-valuenow={elapsed}
      aria-valuetext={
        Math.floor(elapsed / 60) +
        " minutes and " +
        (elapsed % 60) +
        " seconds focused"
      }
    >
      <svg viewBox="-9 0 306 50" preserveAspectRatio="none" aria-hidden="true">
        <g className="wave-wash">
          <path d="M-18 29q38-29 76 0t76 0t76 0t76 0t76 0t76 0t76 0t76 0t76 0V52H-18Z" />
        </g>
        <g className="wave-wash second">
          <path d="M-18 34q38 20 76 0t76 0t76 0t76 0t76 0t76 0t76 0t76 0t76 0V52H-18Z" />
        </g>
        <polyline
          points={trail}
          fill="none"
          stroke="var(--gold)"
          strokeWidth="1.3"
        />
        <polyline
          points={trail}
          fill="none"
          stroke="var(--wine)"
          strokeWidth="2.1"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - fraction}
        />
        <g transform={"translate(" + x + " " + trailY(x) + ")"}>
          <circle r="8" fill="var(--paper)" stroke="var(--gold)" />
          <path
            d="M0 -6 Q1 -1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1 -1 0 -6"
            fill="var(--wine)"
          />
        </g>
      </svg>
    </div>
  );
}
function Focus({ timer, change }) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    if (!timer?.end) return;
    tick(Date.now());
    const id = setInterval(() => {
      const time = Date.now();
      tick(time);
      if (time >= timer.end) clearInterval(id);
    }, 500);
    return () => clearInterval(id);
  }, [timer?.end]);
  const left = timer?.end
    ? Math.max(0, Math.ceil((timer.end - now) / 1000))
    : (timer?.left ?? sessionSeconds);
  const active = timer?.end && left > 0;
  return (
    <>
      <div className="focus">
        <strong>
          {String(Math.floor(left / 60)).padStart(2, "0")}:
          {String(left % 60).padStart(2, "0")}
        </strong>
        <button
          className="primary"
          onClick={() =>
            change(
              active
                ? { left }
                : { end: Date.now() + (left || sessionSeconds) * 1000 },
            )
          }
        >
          {active ? <Pause /> : <Play />}
          {active ? "Pause" : left === 0 ? "Again" : "Start"}
        </button>
        <button aria-label="Reset timer" onClick={() => change(null)}>
          <RotateCcw />
        </button>
        <small role="status">{left === 0 ? "Session complete" : ""}</small>
      </div>
      <FocusTrail {...{ left, active }} />
    </>
  );
}
function Card({ title, icon: Icon, action, children, cls = "" }) {
  return (
    <section className={"card " + cls}>
      <header>
        <h2>
          {Icon && <Icon />}
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}
function Popup({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <button className="close" aria-label="Close" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
function Planner({ user: account, db, accountId }) {
  const { member, profiles, firstName, exercises, monthPrompts, promptLabel } =
    useDirectory();
  const user = accountKey(account);
  const demo = user === "demo";
  const solo = member && !member.shared;
  const spaces = demo
    ? [eliana.id, partner, "Us"]
    : solo
      ? [user]
      : [user, "Us"];
  const [space, switchTo] = useState(demo ? eliana.id : user),
    [page, go] = useState("Overview"),
    [printSection, setPrintSection] = useState("All"),
    [day, pick] = useState(current),
    [row, load] = useState(null),
    [modal, open] = useState(null),
    [busy, lock] = useState(false),
    [error, warn] = useState(""),
    [menu, toggle] = useState(false),
    [welcome, setWelcome] = useState(
      () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [syncStatus, setSyncStatus] = useState("Connecting…"),
    [refresh, retry] = useState(0);
  const dismissWelcome = useCallback(() => setWelcome(false), []);
  const shared = space === "Us",
    databaseSpace = member ? (shared ? member.shared : member.personal) : space,
    cool = !shared && (member ? member.theme === "cyan" : space === partner),
    home = page === "Overview",
    month = date(day).getMonth(),
    week = range(7).map((i) => shift(day, i - ((date(day).getDay() + 6) % 7)));
  const nav = shared
    ? {
        Overview: LayoutDashboard,
        "Master plan": Compass,
        Calendar: CalendarDays,
        Goals: Target,
        "Check-in": Heart,
        Memories: Images,
        Roadmap: Map,
        "Print / Export": Printer,
      }
    : {
        Overview: LayoutDashboard,
        Vision: Compass,
        "Today & Week": CalendarDays,
        "Habits & wellness": Flower2,
        Goals: Target,
        Journal: NotebookPen,
        "Print / Export": Printer,
      };
  const customizeButton = useRef(null);
  const overviewScroll = useRef(0);
  function restoreOverview() {
    requestAnimationFrame(() => {
      customizeButton.current?.focus({ preventScroll: true });
      window.scrollTo(0, overviewScroll.current);
    });
  }
  const syncRef = useRef(() => {});
  const storageSpace = row?.storageSpace;
  useEffect(() => {
    if (!storageSpace) return;
    return watchPlanner(
      db,
      storageSpace,
      () => syncRef.current(),
      setSyncStatus,
    );
  }, [db, storageSpace]);
  useEffect(() => {
    let live = true;
    async function sync() {
      try {
        const next = await read(db, databaseSpace, account);
        if (live) {
          load((previous) =>
            !previous || previous.version < next.version ? next : previous,
          );
        }
      } catch (e) {
        if (live) warn(e.message);
      }
    }
    if (busy || modal) return;
    syncRef.current = sync;
    sync();
    const interval = setInterval(sync, 15000);
    window.addEventListener("focus", sync);
    return () => {
      live = false;
      syncRef.current = () => {};
      clearInterval(interval);
      window.removeEventListener("focus", sync);
    };
  }, [databaseSpace, db, account, busy, modal, refresh]);
  function navigate(p, s = space, section = "All") {
    if (busy) return;
    if (s !== space) {
      load(null);
      setSyncStatus("Connecting…");
      switchTo(s);
      warn("");
    }
    setPrintSection(section);
    go(p);
    toggle(false);
    window.scrollTo(0, 0);
  }
  const d = row?.body;
  async function commit(patch) {
    if (busy) return;
    lock(true);
    warn("");
    try {
      const body = {
        ...d,
        ...(typeof patch === "function" ? await patch() : patch),
      };
      await save(db, row.storageSpace, body, row.version);
      if (body.photos !== d.photos) {
        const removed = d.photos.filter(
          (x) =>
            x.path?.startsWith(row.storageSpace + "/") &&
            !body.photos.some((y) => y.path === x.path),
        );
        for (const x of removed) {
          try {
            await removePhoto(db, x.path);
          } catch {
            alert(
              "Entry saved. The original photo could not be removed from storage.",
            );
          }
        }
      }
      load({ ...row, body, version: row.version + 1 });
      open(null);
      return true;
    } catch (e) {
      warn(e.message);
      return false;
    } finally {
      lock(false);
    }
  }
  const edit = (type, item = { date: day }) => open({ type, item });
  const replace = (type, item) =>
    commit({ [type]: d[type].map((x) => (x.id === item.id ? item : x)) });
  const msg = error && (
    <p role="alert">
      {error}{" "}
      <button
        onClick={() => {
          open(null);
          warn("");
          retry((x) => x + 1);
        }}
      >
        Reload
      </button>
    </p>
  );
  if (!d)
    return (
      <main>
        {msg || "Opening your planner…"}
        {db && <button onClick={() => db.auth.signOut()}>Sign out</button>}
      </main>
    );
  const log = d.days[day] || {};
  const record = (patch) =>
    commit({ days: { ...d.days, [day]: { ...log, ...patch } } });
  const tasks = d.tasks
    .filter((x) => x.date === day)
    .sort((a, b) => Number(b.star) - Number(a.star));
  const events = [...d.events].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
  const actions = d.goals.flatMap((g) => g.actions);
  const habits = activeHabits(d.habits);
  const check = (dt, h) => d.days[dt]?.[h];
  const noteKey = shared ? day.slice(0, 7) : day;
  const prompts = shared ? monthPrompts : ["Gratitude", "I AM", "Reflection"];
  const review = "Review " + week[0];
  const categories = shared
    ? [
        "Faith",
        "Friendship",
        "Mutual respect",
        "Communication",
        "Personal independence",
        "Home",
        "Finances",
        "Family",
        "Future",
        "Experiences",
      ]
    : [
        "Identity",
        "Values",
        "Faith",
        "Career",
        "Study",
        "Health",
        "Finances",
        "Personal growth",
        "Family",
        "Home",
        "Joy",
      ];
  const add = (type, title = "Add " + labels[type]) => (
    <button aria-label={title} onClick={() => edit(type)}>
      <Plus />
    </button>
  );
  function taskRow(t) {
    return (
      <div className="line task-line" key={t.id}>
        <input
          type="checkbox"
          aria-label={t.title}
          checked={t.done}
          onChange={() => replace("tasks", { ...t, done: !t.done })}
        />
        <button
          className={t.done ? "done" : ""}
          onClick={() => edit("tasks", t)}
        >
          {t.title}
          {shared && <small>{firstName(t.owner)}</small>}
        </button>
        {t.star && (
          <span className="star" aria-label="Priority">
            ✦
          </span>
        )}
      </div>
    );
  }
  const priorities = (
    <Card
      title={shared ? "Our priorities" : "Top priorities"}
      icon={CheckCircle2}
      action={<small>{tasks.filter((t) => t.star && t.done).length} / 3</small>}
    >
      {tasks.filter((t) => t.star).map(taskRow)}
      {range(3 - tasks.filter((t) => t.star).length).map((i) => (
        <button
          className="placeholder"
          key={i}
          onClick={() => edit("tasks", { date: day, star: true })}
        >
          <Plus />
          Add a priority
        </button>
      ))}
      <div className="todo-title">
        <b>To-do list</b>
        <small
          title={
            demo
              ? "Other tabs in this browser"
              : "Across your signed-in devices"
          }
        >
          {syncStatus}
        </small>
      </div>
      <form
        className="quick"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const title = form.task.value.trim();
          if (title) {
            const ok = await commit({
              tasks: [
                ...d.tasks,
                {
                  id: uid(),
                  title,
                  date: day,
                  done: false,
                  star: false,
                  owner: "Together",
                },
              ],
            });
            if (ok) form.reset();
          }
        }}
      >
        <input
          aria-label="Quick task"
          name="task"
          required
          placeholder="Quick add a task…"
        />
        <button aria-label="Save quick task">
          <Plus />
        </button>
      </form>
      {tasks
        .filter((t) => !t.star)
        .sort((a, b) => a.done - b.done)
        .map(taskRow)}
    </Card>
  );
  function rings() {
    if (!shared)
      return (
        <Progress
          metrics={[
            {
              label: "Tasks",
              value: rate(tasks.map((t) => t.done)),
              color: "var(--rose)",
            },
            ...(habits.length
              ? [
                  {
                    label: "Habits",
                    value: rate(habits.map(({ id }) => check(day, id))),
                    color: "var(--sage)",
                  },
                ]
              : []),
            {
              label: "Goals",
              value: rate(actions.map((a) => a.done)),
              color: "var(--gold)",
            },
          ]}
        />
      );
    return (
      <div className="rings">
        <Ring
          label="Tasks"
          value={rate(tasks.map((t) => t.done))}
          color="var(--rose)"
        />
        <Ring
          label="Priorities"
          value={rate(tasks.filter((t) => t.star).map((t) => t.done))}
          color="var(--sage)"
        />
        <Ring
          label="Goals"
          value={rate(actions.map((a) => a.done))}
          color="var(--gold)"
        />
      </div>
    );
  }
  function agenda(items) {
    return items.length ? (
      items.map((x) => (
        <button key={x.id} className="event" onClick={() => edit("events", x)}>
          <b>{fmt(x.date)}</b>
          <span>
            {x.title}
            <small>
              {x.time || "All day"}
              {x.end && " – " + x.end}
            </small>
          </span>
          <ChevronRight />
        </button>
      ))
    ) : (
      <button className="empty" onClick={() => edit("events")}>
        <CalendarDays /> Add an event or time block
      </button>
    );
  }
  const upcoming = (
    <Card title="Coming up" icon={CalendarDays} action={add("events")}>
      {agenda(events.filter((x) => x.date >= day).slice(0, 4))}
    </Card>
  );
  const markHabit = (dt, h) => {
    const checked = !check(dt, h);
    const updated = { ...d.days[dt], [h]: checked };
    return saveCheck(
      () => commit({ days: { ...d.days, [dt]: updated } }),
      checked,
      habits.every(({ id }) => updated[id]),
    );
  };
  const moments = d.connections?.[week[0]] || {};
  const markWeek = (values) =>
    saveCheck(
      () => commit({ connections: { ...d.connections, [week[0]]: values } }),
      rituals.some((name) => values[name] && !moments[name]),
      rituals.every((name) => values[name]),
    );
  const tracker = (
    <Card
      title="Weekly habits"
      icon={Flower2}
      cls="wide habit-tools"
      action={
        <div className="habit-header">
          <small>
            {fmt(week[0])} – {fmt(week[6])}
          </small>
          <button onClick={() => open({ type: "habits" })}>
            <Pencil /> Edit habits
          </button>
        </div>
      }
    >
      {!habits.length ? (
        <button className="empty" onClick={() => open({ type: "habits" })}>
          <Plus />
          Add or restore a habit
        </button>
      ) : (
        <div className="grid habit-calendar">
          <span />
          {week.map((dt) => (
            <button
              key={dt}
              disabled={!inside(dt)}
              className={dt === day ? "selected" : ""}
              onClick={() => pick(dt)}
            >
              {fmt(dt, { weekday: "short" }).slice(0, 1)}
              <br />
              {date(dt).getDate()}
            </button>
          ))}
          {habits.map(({ label: name, id: h, icon }, i) => {
            const count = week.filter(
              (dt) => inside(dt) && check(dt, h),
            ).length;
            const total = week.filter(inside).length;
            return (
              <React.Fragment key={h}>
                <div className="habit-label" data-habit={i % 3}>
                  <HabitIcon icon={icon} />
                  <div>
                    {name}
                    <small key={count}>
                      {count} / {total} days
                    </small>
                  </div>
                  <i
                    style={{ width: (100 * count) / total + "%" }}
                    aria-hidden="true"
                  />
                </div>
                {week.map((dt) => (
                  <button
                    key={dt}
                    data-habit={i % 3}
                    aria-label={name + " " + dt}
                    aria-pressed={!!check(dt, h)}
                    disabled={!inside(dt)}
                    onClick={() => markHabit(dt, h)}
                  >
                    {check(dt, h) && <Check />}
                  </button>
                ))}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </Card>
  );
  const mood = (
    <Card title="Mood check-in" icon={Smile} cls="mood-card">
      <Mood key={day} {...{ log, day, record, week, pick }} days={d.days} />
    </Card>
  );
  const steps = (
    <Card title="Steps" icon={Footprints}>
      <Steps
        key={space}
        {...{ space, d, db, commit, accountId }}
        busy={busy || !!modal}
      />
    </Card>
  );
  const timer = (
    <Card title="Focus timer" icon={Timer}>
      <Focus timer={d.timer} change={(timer) => commit({ timer })} />
    </Card>
  );

  const start = iso(new Date(2027, month, 1)),
    offset = (date(start).getDay() + 6) % 7;
  const monthNav = (
    <header>
      <button
        disabled={!month}
        aria-label="Previous month"
        onClick={() => pick(iso(new Date(2027, month - 1, 1)))}
      >
        <ChevronLeft />
      </button>
      <b>{months[month]} 2027</b>
      <button
        disabled={month === 11}
        aria-label="Next month"
        onClick={() => pick(iso(new Date(2027, month + 1, 1)))}
      >
        <ChevronRight />
      </button>
    </header>
  );
  const calendar = (
    <Card
      title="Calendar"
      icon={CalendarDays}
      cls="wide"
      action={add("events")}
    >
      {monthNav}
      <div className="month">
        {"MTWTFSS".split("").map((x, i) => (
          <small key={i}>{x}</small>
        ))}
        {range(offset).map((i) => (
          <span key={i} />
        ))}
        {range(new Date(2027, month + 1, 0).getDate()).map((i) => {
          const dt = shift(start, i),
            count =
              events.filter((e) => e.date === dt).length +
              d.tasks.filter((t) => t.date === dt).length;
          return (
            <button
              key={dt}
              aria-pressed={dt === day}
              aria-label={
                i + 1 + " " + months[month] + " 2027, " + count + " items"
              }
              onClick={() => pick(dt)}
            >
              {i + 1}
              {count > 0 && <i />}
            </button>
          );
        })}
      </div>
    </Card>
  );
  const weekly = (
    <Card title="This week" cls="full" icon={CalendarDays}>
      {week.filter(inside).map((dt) => (
        <button
          key={dt}
          className="event"
          aria-pressed={day === dt}
          onClick={() => pick(dt)}
        >
          <b>{fmt(dt, { weekday: "short", day: "numeric" })}</b>
          <span>
            {events
              .filter((x) => x.date === dt)
              .map((x) => (x.time || "") + " " + x.title)
              .join(" · ") || "Open"}
            <small>
              {d.tasks.filter((t) => t.date === dt && !t.done).length} tasks
              left
            </small>
          </span>
        </button>
      ))}
    </Card>
  );
  const goalProps = { goals: d.goals, day, shared, edit, replace };
  const goalBlock = {
    label: shared ? "Shared goals" : "My goals",
    icon: Target,
    card: <Goals {...goalProps} overview view={() => navigate("Goals")} />,
  };
  const roadmap = range(4).map((i) => (
    <Card
      key={i}
      title={
        "Q" +
        (i + 1) +
        " · " +
        months[i * 3].slice(0, 3) +
        " – " +
        months[i * 3 + 2].slice(0, 3)
      }
      action={
        <button
          aria-label={"Edit Q" + (i + 1)}
          onClick={() => open({ type: "plan" })}
        >
          <Pencil />
        </button>
      }
    >
      <p>{d.plan["Q" + (i + 1)] || "Quarterly focus"}</p>
      {d.goals.map(
        (g) =>
          (g.steps[i] || quarter(g.date) === i + 1) && (
            <p key={g.id}>
              <b>{g.title}</b> {g.steps[i]}{" "}
              {quarter(g.date) === i + 1 && " · Due " + fmt(g.date)}
            </p>
          ),
      )}
      {events
        .filter((x) => quarter(x.date) === i + 1)
        .map((x) => (
          <p key={x.id}>
            {fmt(x.date)} · {x.title}
          </p>
        ))}
    </Card>
  ));
  function album(m) {
    return (
      <Card
        key={m}
        title={shared ? months[m] : "Vision board"}
        action={
          <button
            aria-label={shared ? "Add memory in " + months[m] : "Add vision"}
            onClick={() =>
              edit("photos", {
                date: shared && m !== month ? iso(new Date(2027, m, 1)) : day,
              })
            }
          >
            <Plus />
          </button>
        }
      >
        {d.photos
          .filter((x) => !shared || date(x.date).getMonth() === m)
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((x) => (
            <button
              className="memory"
              key={x.id}
              onClick={() => edit("photos", x)}
            >
              {x.path && (
                <Photo key={x.path} item={x} space={row.storageSpace} db={db} />
              )}
              <small>
                {fmt(x.date)} {x.star && "✦ Milestone"}
              </small>
              {x.title}
              {x.special && <small>{x.special}</small>}
            </button>
          ))}
      </Card>
    );
  }
  const plan = (
    <Card
      title={shared ? "Relationship master plan" : "My 2027 master plan"}
      cls="full"
      icon={Compass}
      action={
        <button onClick={() => open({ type: "plan" })}>
          <Pencil />
          Edit
        </button>
      }
    >
      <div className="tiles">
        {categories.map((c) => (
          <div key={c}>
            <b>{c}</b>
            <p>{d.plan[c] || "—"}</p>
          </div>
        ))}
      </div>
    </Card>
  );
  const notes = (
    <Card
      cls="full"
      title={shared ? months[month] + " check-in" : "Daily journal"}
      icon={NotebookPen}
      action={
        <button onClick={() => open({ type: "notes" })}>
          <Pencil />
          Write
        </button>
      }
    >
      {shared && monthNav}
      {prompts.map((p) => (
        <div key={p}>
          <b>{promptLabel(p)}</b>
          <p>{d.notes[noteKey]?.[p] || "—"}</p>
        </div>
      ))}
      {!shared && (
        <>
          <b>Weekly review · {fmt(week[0])}</b>
          <p>{d.notes[review] || "—"}</p>
        </>
      )}
    </Card>
  );
  const workbook = shared && (
    <>
      {plan}
      {exercises.map(([title, groups]) => (
        <Card
          key={title}
          title={title}
          icon={BookOpen}
          cls="book-card"
          action={
            <button
              aria-label={"Write " + title}
              onClick={() => open({ type: "exercise", groups, title })}
            >
              <Pencil />
            </button>
          }
        >
          {groups.map(([label, ...prompts]) => (
            <details key={label}>
              <summary>
                {label} ·{" "}
                {prompts.filter(([key]) => d.plan[key]?.trim()).length} /{" "}
                {prompts.length}
              </summary>
              {prompts.map(([key, label]) => (
                <React.Fragment key={key}>
                  <small>{label}</small>
                  <p>{d.plan[key] || "—"}</p>
                </React.Fragment>
              ))}
            </details>
          ))}
        </Card>
      ))}
      <Card title="Photos for our plan" cls="full" icon={Images}>
        {d.photos.some((x) => x.path) ? (
          <>
            <p>
              Choose images from our shared memories for the cover, vision board
              and year in review.
            </p>
            <div className="album-grid">
              {pictures.map((key) => {
                const selected = d.photos.find(
                  (x) => x.path && x.id === d.pictures?.[key],
                );
                return (
                  <div key={key}>
                    <label>
                      {key}
                      <select
                        aria-label={key + " photo"}
                        value={selected?.id || ""}
                        onChange={(e) =>
                          commit({
                            pictures: { ...d.pictures, [key]: e.target.value },
                          })
                        }
                      >
                        <option value="">Leave blank</option>
                        {d.photos
                          .filter((x) => x.path)
                          .map((x) => (
                            <option key={x.id} value={x.id}>
                              {fmt(x.date)} · {x.title}
                            </option>
                          ))}
                      </select>
                    </label>
                    {selected && (
                      <Photo
                        db={db}
                        item={selected}
                        key={selected.path}
                        space={row.storageSpace}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <button onClick={() => navigate("Memories")}>
            <Plus />
            Add a memory photo first
          </button>
        )}
      </Card>
    </>
  );
  const printing = page === "Print / Export";
  const balanceMonth = day.slice(0, 7);
  const balance = !shared && (
    <Card
      title="Life balance"
      icon={Flower2}
      cls="full"
      action={<small>{months[month]} 2027</small>}
    >
      <Balance
        values={d.balance?.[balanceMonth]}
        change={(values) =>
          commit({ balance: { ...d.balance, [balanceMonth]: values } })
        }
      />
    </Card>
  );
  const dailyProgress = (
    <Card title={shared ? "Our progress" : "Daily progress"} icon={Sprout}>
      {rings()}
    </Card>
  );
  const commonBlocks = {
    priorities: {
      label: shared ? "Our priorities" : "Top priorities & to-dos",
      icon: CheckCircle2,
      card: priorities,
    },
    progress: {
      label: shared ? "Our progress" : "Daily progress",
      icon: Sprout,
      card: dailyProgress,
    },
  };
  const datesBlock = { label: "Coming up", icon: CalendarDays, card: upcoming };
  const weatherCard = <Weather key={space} space={accountId ?? space} />;
  const baseBlocks = shared
    ? {
        ...commonBlocks,
        upcoming: datesBlock,
        together: {
          label: "This week together",
          icon: Heart,
          card: (
            <Card title="This week together" icon={Heart}>
              <Connection
                weekLabel={fmt(week[0]) + " – " + fmt(week[6])}
                values={moments}
                onToggle={markWeek}
              />
            </Card>
          ),
        },
        dateIdeas: {
          label: "A date for two",
          icon: Sparkles,
          card: (
            <Card title="A date for two" icon={Sparkles}>
              <DateIdeas
                plan={(title) => edit("events", { title, date: day })}
              />
            </Card>
          ),
        },
        memories: {
          label: "Memories",
          icon: Images,
          card: (
            <Card
              title={months[month] + " memories"}
              icon={Images}
              action={
                <button
                  aria-label="Add a memory"
                  onClick={() => edit("photos")}
                >
                  <Plus />
                </button>
              }
            >
              <Highlights
                key={month}
                items={d.photos
                  .filter((x) => date(x.date).getMonth() === month)
                  .sort((a, b) => b.date.localeCompare(a.date))}
                photo={(item) => (
                  <Photo db={db} item={item} space={row.storageSpace} />
                )}
                album={() => navigate("Memories")}
              />
            </Card>
          ),
        },
      }
    : {
        ...commonBlocks,
        timer: { label: "Focus timer", icon: Timer, card: timer },
        mood: { label: "Mood check-in", icon: Smile, card: mood },
        upcoming: datesBlock,
        habits: { label: "Weekly habits", icon: Flower2, card: tracker },
        steps: { label: "Steps", icon: Footprints, card: steps },
        weather: {
          label: "Weather",
          icon: CloudSun,
          card: (
            <Card title="Weather" icon={CloudSun}>
              {weatherCard}
            </Card>
          ),
        },
      };
  const blocks = {
    ...baseBlocks,
    ...reflectionBlocks(log, shared, open),
    goals: goalBlock,
  };
  const editingLayout = modal?.type === "layout";
  const layout = overviewLayout(
    blocks,
    editingLayout ? modal.layout : d.overview,
    shared,
  );
  const markers = layout.hidden.includes(shared ? "together" : "habits")
    ? []
    : shared
      ? rituals.map((ritual, i) => ({
          label: ["Together", "Kindness", "Fun & rest"][i],
          tip: ritual,
          done: !!moments[ritual],
          toggle: () => markWeek({ ...moments, [ritual]: !moments[ritual] }),
        }))
      : habits.map(({ label, id: h }) => ({
          label,
          tip: label + " · " + fmt(day),
          done: !!check(day, h),
          toggle: () => markHabit(day, h),
        }));
  const content = {
    Overview: (
      <OverviewGrid
        {...{ layout, blocks, shared, busy, msg }}
        editing={editingLayout}
        owner={firstName(space)}
        change={(next) => open({ type: "layout", layout: next })}
        cancel={() => {
          if (!busy) {
            open(null);
            restoreOverview();
          }
        }}
        save={async () => {
          const ok = await commit({ overview: layout });
          if (ok) restoreOverview();
          return ok;
        }}
      />
    ),
    Vision: (
      <>
        <VisionBoard
          printBoard={() => navigate("Print / Export", space, "Vision")}
          {...{ d, space, storageSpace, db, commit, day, edit, Photo }}
        />
        {balance}
        {plan}
      </>
    ),
    "Master plan": workbook,
    Goals: <Goals {...goalProps} />,
    "Today & Week": (
      <>
        {calendar}
        {priorities}
        <Card title="Day schedule" action={add("events", "Schedule event")}>
          {agenda(events.filter((x) => x.date === day))}
        </Card>
        {timer}
        {weekly}
      </>
    ),
    Calendar: (
      <>
        {calendar}
        {priorities}
        <Card title="Day schedule">
          {agenda(events.filter((x) => x.date === day))}
        </Card>
        {weekly}
      </>
    ),
    "Habits & wellness": (
      <>
        {tracker}
        <div className="stack">
          {steps}
          {mood}
        </div>
        {balance}
      </>
    ),
    Journal: notes,
    "Check-in": notes,
    Memories: months.map((_, i) => album(i)),
    Roadmap: roadmap,
  };
  const datePicker = (
    <div className="date">
      {day !== current() && inside(iso(new Date())) && (
        <button onClick={() => pick(current())}>Today</button>
      )}
      <button
        disabled={day === first}
        aria-label="Previous day"
        onClick={() => pick(shift(day, -1))}
      >
        <ChevronLeft />
      </button>
      <input
        type="date"
        min={first}
        max={last}
        aria-label="Planner date"
        value={day}
        onChange={(e) => inside(e.target.value) && pick(e.target.value)}
      />
      <button
        disabled={day === last}
        aria-label="Next day"
        onClick={() => pick(shift(day, 1))}
      >
        <ChevronRight />
      </button>
    </div>
  );
  return (
    <div
      className={shared ? "shared" : cool ? "personal cyan" : "personal blush"}
    >
      {welcome && <Welcome dismiss={dismissWelcome} />}
      <aside hidden={editingLayout} className={menu ? "show" : ""}>
        <div className="brand">
          <Leaf />
          Our Life <small>2 0 2 7</small>
        </div>
        <small>{shared ? "Together" : firstName(space) + "’s space"}</small>
        <nav>
          {Object.entries(nav).map(([p, Icon]) => (
            <button
              key={p}
              aria-current={page === p ? "page" : undefined}
              onClick={() => navigate(p)}
            >
              <Icon />
              {p}
            </button>
          ))}
        </nav>
        <div className="foot">
          <button
            onClick={() => {
              toggle(false);
              window.scrollTo(0, 0);
              setWelcome(true);
            }}
          >
            <Sunrise />
            Replay welcome
          </button>
          {!shared && !solo && (
            <button onClick={() => navigate("Print / Export", "Us")}>
              <Printer />
              Print shared plan
            </button>
          )}
          {db && <button onClick={() => db.auth.signOut()}>Sign out</button>}
        </div>
      </aside>
      {menu && (
        <button
          className="overlay"
          aria-label="Close navigation"
          onClick={() => toggle(false)}
        />
      )}
      <main className={editingLayout ? "customizing" : undefined}>
        <div className="bar">
          <button
            className="hamb"
            aria-label="Navigation"
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
          <div className="switch">
            {spaces.map((s) => (
              <button
                key={s}
                title={profiles[s]?.fullName}
                aria-pressed={s === space}
                onClick={() => navigate("Overview", s)}
              >
                {s === "Us" ? (
                  <Heart />
                ) : (
                  <i aria-hidden="true">{profiles[s].initials}</i>
                )}
                <span>{firstName(s)}</span>
              </button>
            ))}
            {solo && (
              <button
                onClick={() => open({ type: "partners" })}
                disabled={busy || editingLayout}
              >
                <Heart />
                {member.incoming.length
                  ? "Invitations (" + member.incoming.length + ")"
                  : member.outgoing
                    ? "Pending invite"
                    : "Invite partner"}
              </button>
            )}
          </div>
          <small role="status">
            {busy
              ? "Saving…"
              : demo
                ? "Local demo · All spaces visible on this browser"
                : "Signed in · " + firstName(user)}
          </small>
        </div>
        {!modal && msg}
        <fieldset disabled={busy}>
          {home ? (
            <Scenery
              key={space}
              saved={d.scenery}
              cool={cool}
              owner={firstName(space)}
              {...{ shared, markers }}
              paused={!!modal || welcome}
              taskCount={
                layout.hidden.includes("priorities")
                  ? null
                  : tasks.filter((t) => !t.done).length
              }
              dateLabel={fmt(day, {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
              weather={
                layout.weather === "banner" &&
                !layout.hidden.includes("weather")
                  ? weatherCard
                  : null
              }
              open={(type) =>
                type === "task" ? edit("tasks") : open({ type })
              }
            />
          ) : (
            <div className="heading">
              <div>
                <small>{firstName(space)} / 2027</small>
                <h1>{page}</h1>
              </div>
              {datePicker}
            </div>
          )}
          {home && (
            <div className="sub">
              <h2>{shared ? "Our day" : "My day"}</h2>
              <button
                className="customize"
                ref={customizeButton}
                onClick={() => {
                  prepareSounds();
                  overviewScroll.current = window.scrollY;
                  open({ type: "layout", layout });
                }}
              >
                <SlidersHorizontal />
                Customize
              </button>
              {datePicker}
            </div>
          )}
          {printing ? (
            <PrintBook
              initialSection={printSection}
              key={space + printSection}
              profile={profiles[space]}
              storageSpace={storageSpace}
              data={d}
              day={day}
              monday={week[0]}
              db={db}
              Photo={Photo}
            />
          ) : (
            <div key={page} className="cards">
              {content[page]}
            </div>
          )}
        </fieldset>
        {modal && !editingLayout && (
          <Popup close={() => !busy && open(null)}>
            {modal.type === "partners" ? (
              <Partners
                onOpen={() => {
                  open(null);
                  navigate("Overview", "Us");
                }}
              />
            ) : modal.type === "habits" ? (
              <HabitEditor
                saved={d.habits}
                {...{ busy, msg }}
                save={(habits) => commit({ habits })}
              />
            ) : modal.type === "scene" ? (
              <SceneEditor
                saved={d.scenery}
                cool={cool}
                {...{ shared, msg, busy }}
                save={(scenery) => commit({ scenery })}
              />
            ) : modal.type === "reflections" ? (
              <ReflectionEditor
                {...{ modal, log, record, shared, busy, msg }}
                owner={firstName(space)}
                dateLabel={fmt(day)}
                cancel={() => open(null)}
              />
            ) : (
              <Editor
                {...{
                  modal,
                  shared,
                  day,
                  d,
                  commit,
                  busy,
                  db,
                  space: row.storageSpace,
                  categories,
                  prompts,
                  noteKey,
                  review,
                  msg,
                }}
              />
            )}
          </Popup>
        )}
      </main>
    </div>
  );
}
function Editor({
  modal,
  shared,
  day,
  d,
  commit,
  busy,
  db,
  space,
  categories,
  prompts,
  noteKey,
  review,
  msg,
}) {
  const { people, firstName, promptLabel } = useDirectory();
  const { type, item: x = {} } = modal;
  const [actions, update] = useState(x.actions || [{ title: "", done: false }]);
  const fields =
    type === "plan"
      ? [...categories, ...(shared ? ["Q1", "Q2", "Q3", "Q4"] : [])]
      : type === "notes"
        ? [...prompts, ...(shared ? [] : ["Weekly review"])]
        : null;
  const title =
    type === "exercise"
      ? modal.title
      : type === "plan"
        ? "Master plan"
        : type === "notes"
          ? shared
            ? "Monthly check-in"
            : "Journal"
          : (x.id ? "Edit " : "New ") +
            (type === "photos" && !shared ? "vision" : labels[type]);
  function submit(e) {
    e.preventDefault();
    const form = e.target,
      values = Object.fromEntries(new FormData(form));
    if (type === "plan" || type === "exercise")
      return commit({ plan: { ...d.plan, ...values } });

    if (type === "notes") {
      const notes = { ...d.notes };
      if (!shared) {
        notes[review] = values["Weekly review"];
        delete values["Weekly review"];
      }
      notes[noteKey] = { ...notes[noteKey], ...values };
      return commit({ notes });
    }
    const item = {
      ...x,
      id: x.id || uid(),
      title: values.title.trim(),
      date: values.date,
      star: !!values.star,
      owner: values.owner || "Together",
      done: x.done || false,
    };
    if (!item.title) return alert("Please enter a title.");
    if (type === "photos" && shared) item.special = values.special;
    if (type === "photos" && !shared && item.title !== x.title)
      delete item.imported;
    if (type === "photos" && !shared) item.frame = values.frame;
    if (type === "photos" && values.remove) delete item.path;
    if (type === "events") {
      if (values.end && (!values.time || values.time >= values.end))
        return alert("Choose a start time before the end time.");
      Object.assign(item, { time: values.time, end: values.end });
    }
    if (
      type === "tasks" &&
      item.star &&
      d.tasks.filter((t) => t.id !== x.id && t.star && t.date === item.date)
        .length >= 3
    )
      return alert("Choose up to three priorities per day.");
    if (type === "goals") {
      Object.assign(item, {
        reason: values.reason,
        period: values.period,
        tone: values.tone,
        area: values.area,
        actions: actions
          .filter((a) => a.title.trim())
          .map((a) => ({ ...a, title: a.title.trim() })),
        steps: range(4).map((i) => values["q" + i]),
      });
    }
    commit(async () => {
      if (values.file?.size) item.path = await upload(db, space, values.file);
      return {
        [type]: x.id
          ? d[type].map((t) => (t.id === x.id ? item : t))
          : [...d[type], item],
      };
    });
  }
  return (
    <form onSubmit={submit}>
      <h2 id="dialog-title">{title}</h2>
      <fieldset disabled={busy}>
        {type === "exercise" ? (
          <>
            <p>
              These answers belong to Us. Only include what you want to share
              and print.
            </p>
            {modal.groups.map(([title, ...fields]) => (
              <fieldset key={title}>
                <legend>
                  <b>{title}</b>
                </legend>
                {fields.map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <textarea name={key} defaultValue={d.plan[key]} />
                  </label>
                ))}
              </fieldset>
            ))}
          </>
        ) : fields ? (
          fields.map((f) => (
            <label key={f}>
              {promptLabel(f)}
              <textarea
                name={f}
                defaultValue={
                  type === "plan"
                    ? d.plan[f]
                    : f === "Weekly review"
                      ? d.notes[review]
                      : d.notes[noteKey]?.[f]
                }
              />
            </label>
          ))
        ) : (
          <>
            <label>
              {type === "photos" ? "Caption" : "Title"}
              <input required name="title" defaultValue={x.title} />
            </label>
            <label>
              {type === "goals" ? "Due date" : "Date"}
              <input
                required
                type="date"
                name="date"
                min={first}
                max={last}
                defaultValue={x.date}
              />
            </label>
            {shared && ["tasks", "goals"].includes(type) && (
              <label>
                Owner
                <select name="owner" defaultValue={x.owner}>
                  {["Together", ...people.map((person) => person.id)].map(
                    (s) => (
                      <option key={s} value={s}>
                        {firstName(s)}
                      </option>
                    ),
                  )}
                </select>
              </label>
            )}
            {type === "tasks" && (
              <label>
                <input type="checkbox" name="star" defaultChecked={x.star} />{" "}
                Top priority
              </label>
            )}
            {type === "events" && (
              <>
                <label>
                  Start
                  <input type="time" name="time" defaultValue={x.time} />
                </label>
                <label>
                  End
                  <input type="time" name="end" defaultValue={x.end} />
                </label>
              </>
            )}
            {type === "photos" && (
              <>
                {x.path && !shared && (
                  <div className="vision-original">
                    <Photo db={db} item={x} space={space} />
                  </div>
                )}
                <label>
                  Photo
                  <input type="file" name="file" accept="image/*" />
                </label>
                {!shared && (
                  <label>
                    Collage framing
                    <select name="frame" defaultValue={x.frame}>
                      <option value="center">Centre and fill</option>
                      <option value="whole">Fit the whole photo</option>
                      <option value="top">Keep the top</option>
                      <option value="bottom">Keep the bottom</option>
                      <option value="left">Keep the left</option>
                      <option value="right">Keep the right</option>
                    </select>
                  </label>
                )}
                {x.path && (
                  <label>
                    <input type="checkbox" name="remove" /> Remove photo
                  </label>
                )}
                {shared && (
                  <label>
                    What made it special?
                    <textarea name="special" defaultValue={x.special} />
                  </label>
                )}
                {shared && (
                  <label>
                    <input
                      type="checkbox"
                      name="star"
                      defaultChecked={x.star}
                    />{" "}
                    Milestone
                  </label>
                )}
              </>
            )}
            {type === "goals" && (
              <>
                <label>
                  Period
                  <select name="period" defaultValue={x.period}>
                    {["Annual", "Q1", "Q2", "Q3", "Q4"].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Why it matters
                  <textarea name="reason" defaultValue={x.reason} />
                </label>
                <GoalFields
                  goal={x}
                  {...{ actions, update, categories }}
                  position={
                    x.id
                      ? d.goals.findIndex((g) => g.id === x.id)
                      : d.goals.length
                  }
                />
                {range(4).map((i) => (
                  <label key={i}>
                    Q{i + 1} milestone
                    <input name={"q" + i} defaultValue={x.steps?.[i]} />
                  </label>
                ))}
              </>
            )}
          </>
        )}
        {msg}
        <header>
          <button className="primary">Save</button>
          {x.id && (
            <button
              type="button"
              onClick={() =>
                confirm("Delete this entry?") &&
                commit({ [type]: d[type].filter((t) => t.id !== x.id) })
              }
            >
              Delete
            </button>
          )}
        </header>
      </fieldset>
    </form>
  );
}
createRoot(document.getElementById("root")).render(<App />);
