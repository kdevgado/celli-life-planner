import { activeHabits } from "./Habits";
import { CollagePage, collagePages } from "./Collage";
import { useDirectory } from "./Directory";
import React, { useLayoutEffect, useRef, useState } from "react";
import { Camera, Printer, Check } from "lucide-react";
import {
  monthNames,
  vision,
  ordinary,
  future,
  yearEnd,
  rituals,
  pct,
} from "./workbook";
import "./paper.css";

const tabs = [
  "Overview",
  "Vision",
  "Together",
  "Goals",
  "Roadmap",
  "Memories",
  "Review",
];
const index = [
  ["Cover", "Our relationship master plan"],
  ["Dashboard", "Our relationship dashboard", "Overview"],
  ["Vision board", "Our shared vision", "Vision"],
  ["One team", "Two lives, one team", "Together"],
  ["Ordinary days", "Faith, friendship & ordinary days", "Together"],
  ["Communication", "Respect, communication & repair", "Together"],
  ["Home & family", "Home, finances & family", "Together"],
  ["Goals", "Three shared priorities", "Goals"],
  ["Roadmap", "Our seasons of 2027", "Roadmap"],
  ["January – June", "Our year in memories", "Memories"],
  ["July – December", "Our year in memories", "Memories"],
  ["Monthly check-in", "Our monthly check-in", "Review"],
  ["Year in review", "Look how far we came", "Review"],
];
const groups = {
  "Master plan": [3, 4, 5, 6, 7],
  Memories: [10, 11],
  Reviews: [12, 13],
};
const tones = ["pink", "sand", "green", "lilac", "sand", "blue"];
const nums = (n) => Array.from({ length: n }, (_, i) => i);
const two = (n) => String(n).padStart(2, "0");
const monthOf = (date) => Number(date.slice(5, 7)) - 1;
const shortDate = (date) =>
  Number(date.slice(8)) + " " + monthNames[monthOf(date)].slice(0, 3);
const leadLine = (a) =>
  (a.done ? "✓ " : "○ ") + a.title + (a.date ? " · " + shortDate(a.date) : "");
const eventLine = (x) =>
  [shortDate(x.date), x.time && x.time + (x.end ? "–" + x.end : ""), x.title]
    .filter(Boolean)
    .join(" · ");

function Sheet({ profile, page, title, tab, hint, children, layout }) {
  const {
    people: [personA, personB],
  } = useDirectory();
  return (
    <div className="sheet-slot">
      <section
        className={"sheet " + (layout || "")}
        aria-label={"Sheet " + page + " · " + title}
        data-page={page}
      >
        {page === 1 && !profile ? (
          children
        ) : (
          <>
            <div className="folio-top">
              <b>
                {profile
                  ? profile.initials
                  : personA.initials + " & " + personB.initials}
                  /  2027
              </b>
              {(profile ? personalTabs : tabs).map((t) => (
                <span
                  key={t}
                  className={
                    t === (tab === "Vision collage" ? "Vision" : tab)
                      ? "here"
                      : ""
                  }
                >
                  {t}
                </span>
              ))}
              <b>{profile ? "Personal planner" : "Our life planner"}</b>
            </div>
            <div className="folio-heading">
              <h2>{title}</h2>
              <div>{hint}</div>
            </div>
            <div className="sheet-body">{children}</div>
            <div className="folio-bottom">
              <b>
                {profile
                  ? profile.fullName + "  /  2027 personal planner"
                  : personA.fullName +
                    " & " +
                    personB.fullName +
                    "  /  2027 relationship master plan"}
              </b>
              <b>{two(page)}</b>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
function Ruled({ label, value, lines = 2, step = 6.8 }) {
  return (
    <div className="response">
      {label && <div className="tag">{label}</div>}
      <div className="rules" style={{ "--rows": lines, "--step": step + "mm" }}>
        {nums(lines).map((i) => (
          <i key={i} style={{ top: "calc(" + i + " * var(--step))" }} />
        ))}
        <span>{value}</span>
      </div>
    </div>
  );
}
function Box({ title, tone = "", className = "", children }) {
  return (
    <div className={"sheet-box " + tone + " " + className}>
      {title && <div className="tag">{title}</div>}
      {children}
    </div>
  );
}
function CheckRow({ label, done }) {
  return (
    <div className="check-row">
      <span>{done && <Check />}</span>
      {label}
    </div>
  );
}
function GoalDial({ goals }) {
  const done = goals.flatMap((g) => g.actions).filter((a) => a.done).length;
  const total = goals.flatMap((g) => g.actions).length;
  return (
    <div
      className="dial"
      aria-label={done + " of " + total + " lead actions completed"}
    >
      <svg viewBox="0 0 160 160" aria-hidden="true">
        {[74, 56, 38].map((r, i) => {
          const progress = pct(goals[i]?.actions.map((a) => a.done) || []);
          return (
            <g
              key={r}
              fill="none"
              strokeWidth="8"
              transform="rotate(-90 80 80)"
            >
              <circle
                cx="80"
                cy="80"
                r={r}
                stroke={["#f7e4e8", "#e7efe6", "#f0eaf6"][i]}
              />
              {progress > 0 && (
                <circle
                  cx="80"
                  cy="80"
                  r={r}
                  pathLength="100"
                  stroke={["#bc667b", "#729178", "#9e7fbc"][i]}
                  strokeLinecap="round"
                  strokeDasharray={progress + " 100"}
                />
              )}
            </g>
          );
        })}
      </svg>
      <b>
        {total ? done + " / " + total : "OUR"}
        <br />
        STEPS
      </b>
    </div>
  );
}
function MemoryBox({ entry, month, picture }) {
  return (
    <Box className="memory-box">
      <div className="tag">
        <strong>{two(month + 1)}</strong> {monthNames[month]}
        {entry?.star && " ✦ Milestone"}
      </div>
      {picture(entry, "Add photo / ticket / keepsake")}
      <Ruled
        label="Date / memory"
        value={entry && shortDate(entry.date) + " · " + entry.title}
        lines={1}
        step={5.7}
      />
      <Ruled
        label="What made it special?"
        value={entry?.special}
        lines={1}
        step={5.7}
      />
    </Box>
  );
}

function Workbook({
  data,
  day,
  monday,
  db,
  Photo,
  filter,
  blank,
  storageSpace,
}) {
  const {
    people: [personA, personB],
    firstName,
    team,
    repair,
    reflection,
  } = useDirectory();
  const { plan, goals, tasks, photos, notes } = data;
  const month = monthOf(day),
    stamp = day.slice(0, 7),
    name = monthNames[month];
  const entries = [...photos].sort((a, b) => a.date.localeCompare(b.date));
  const events = [...data.events].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
  const dates = events.filter((x) => x.date >= day);
  const memories = monthNames.map((_, m) =>
    entries.filter((x) => monthOf(x.date) === m),
  );
  const priorities = tasks
    .filter((t) => t.star && t.date.startsWith(stamp))
    .sort((a, b) => a.date.localeCompare(b.date));
  const checkin = notes[stamp] || {};
  const weekly = data.connections?.[monday] || {};
  const chosen = (key) =>
    entries.find((e) => e.id === data.pictures?.[key] && e.path);
  function picture(item, label) {
    return (
      <div className="photo-window">
        {item?.path ? (
          <Photo key={item.path} item={item} space={storageSpace} db={db} />
        ) : (
          <>
            <Camera />
            {label}
          </>
        )}
      </div>
    );
  }
  function fields(group, rows = 3, values = plan, step) {
    return group
      .slice(1)
      .map(([key, label], i) => (
        <Ruled
          key={key}
          label={label}
          value={values[key]}
          lines={Array.isArray(rows) ? rows[i] : rows}
          step={step}
        />
      ));
  }
  function page(n, hint, layout, children) {
    const [section, title, tab] = index[n - 1];
    if (filter !== "All" && filter !== section && !groups[filter]?.includes(n))
      return null;
    return (
      <Sheet page={n} title={title} tab={tab} hint={hint} layout={layout}>
        {children}
      </Sheet>
    );
  }
  const extras = memories.flatMap((arr, m) =>
    (filter === "January – June" && m >= 6) ||
    (filter === "July – December" && m < 6)
      ? []
      : arr.slice(1),
  );
  return (
    <>
      {page(
        1,
        "",
        "cover",
        <div className="cover-frame">
          <div className="cover-title">
            <div className="tag">The year we choose intentionally</div>
            <div>
              <div className="cover-year">2027</div>
              <h2>
                Our relationship
                <br />
                master plan
              </h2>
              <em>
                {personA.fullName} &amp; {personB.fullName}
              </em>
              <p>
                Rooted in God. Growing in friendship.
                <br />
                Two personal journeys, one shared vision.
              </p>
              <Ruled
                label="Our words for the year"
                value={plan["Shared values"]}
                lines={2}
              />
            </div>
            <div className="tag">Landscape edition  /  Print &amp; keep</div>
          </div>
          <div className="cover-print pink">
            {picture(chosen("Cover"), "Our favourite photo")}
            <em>A little scrapbook of our life together</em>
          </div>
        </div>,
      )}
      {page(
        2,
        "A snapshot of our shared plans and moments together. Use the circles to track actions we’ve chosen together.",
        "overview-page",
        <>
          <Box
            title={
              blank ? "This month’s top priorities" : name + " · top priorities"
            }
          >
            {nums(3).map((i) => {
              const t = priorities[i];
              return (
                <Ruled
                  key={i}
                  label={
                    two(i + 1) +
                    (t
                      ? "  /  " +
                        shortDate(t.date) +
                        " · " +
                        firstName(t.owner) +
                        (t.done ? " · Done" : "")
                      : "")
                  }
                  value={t?.title}
                  lines={2}
                />
              );
            })}
          </Box>
          <Box title="Shared goal progress" className="dial-box">
            <div>One ring for each goal, starting on the outside.</div>
            <GoalDial goals={goals} />
            <div>Actions completed across our three goals</div>
          </Box>
          <Box title="Next on our calendar">
            {nums(3).map((i) => (
              <Ruled
                key={i}
                label={dates[i] ? shortDate(dates[i].date) : "Date"}
                value={
                  dates[i] &&
                  [dates[i].time, dates[i].title].filter(Boolean).join(" · ")
                }
                lines={2}
              />
            ))}
          </Box>
          <Box title="Friendship this week">
            <div>Small ways to make time for each other.</div>
            {rituals.map((r) => (
              <div key={r}>
                <CheckRow done={weekly[r]} label={r} />
                <Ruled lines={1} step={5} />
              </div>
            ))}
          </Box>
          <Box title="A monthly memory" className="snapshot" tone="pink">
            {picture(memories[month][0], "Photo / ticket")}
            <Ruled
              label="What made it special?"
              value={memories[month][0]?.special || memories[month][0]?.title}
              lines={2}
            />
          </Box>
          <Box tone="sand">
            <Ruled
              label="How we want this month to feel"
              lines={3}
              value={checkin["Three words for this month"]}
            />
            <Ruled
              label="One thing we can make space for"
              lines={3}
              value={checkin["Make space for"]}
            />
          </Box>
        </>,
      )}
      {page(
        3,
        "Choose six images or words together. Leave space for a drawing, a photograph or a small reminder.",
        "vision-page",
        vision.map(([title, hint, key], i) => (
          <Box key={title} tone={tones[i]} title={title}>
            <div>{hint}</div>
            {picture(chosen(title), "Vision photo / drawing")}
            <Ruled
              label="Our vision in one phrase"
              lines={2}
              value={plan[key]}
            />
          </Box>
        )),
      )}
      {page(
        4,
        "Reflect separately first. Share only what you each choose, and leave room for both of you to grow.",
        "",
        team.map((g, i) => (
          <Box key={g[0]} tone={tones[i]}>
            <h3>{g[0]}</h3>
            {fields(g, i === 1 ? [3, 3, 3, 2] : [1, 3, 3, 3])}
          </Box>
        )),
      )}
      {page(
        5,
        "A shared life takes shape in ordinary moments. Choose a rhythm that feels kind and realistic.",
        "",
        ordinary.map((g, i) => (
          <Box key={g[0]} tone={["pink", "", "sand"][i]} title={g[0]}>
            <div>
              {
                [
                  "How do we support our faith together and leave room for personal growth?",
                  "Imagine a day with time for each other and time for ourselves.",
                  "What little rituals help us stay close when life gets busy?",
                ][i]
              }
            </div>
            {fields(g, i === 2 ? 2 : 4)}
          </Box>
        )),
      )}
      {page(
        6,
        "Agree on how to ask for space, listen to one another and reconnect.",
        "repair-page",
        <>
          <div className="sheet-stack">
            <Box title="Safety and dignity" tone="pink" className="compact">
              <div>
                We can both say no, take space and speak honestly. Neither of us
                has to continue a conversation when we feel unsafe. We agree to
                avoid insults, pressure, threats and intimidation.
              </div>
            </Box>
            <Box title={repair[0][0]}>{fields(repair[0], 4)}</Box>
          </div>
          <div className="sheet-stack">
            <Box title="A simple repair flow">
              <div className="repair-flow">
                {["Pause", "Listen", "Own", "Repair"].map((s, i) => (
                  <Box key={s} tone={["sand", "green", "lilac", "pink"][i]}>
                    <h3>{two(i + 1)}</h3>
                    <div className="tag">{s}</div>
                    {
                      [
                        "Take a breath",
                        "Hear fully",
                        "Name my part",
                        "Agree a step",
                      ][i]
                    }
                  </Box>
                ))}
              </div>
              <div>
                After a break, choose a time to return if we both feel safe and
                ready.
              </div>
            </Box>
            <Box tone="sand" title={repair[1][0]}>
              <div>What is one thing I can take responsibility for?</div>
              <div className="two-fields">{fields(repair[1], 6)}</div>
            </Box>
          </div>
        </>,
      )}
      {page(
        7,
        "Use these questions to start a conversation about the future, at a pace you both choose.",
        "future-page",
        <>
          {future.map((g, i) => (
            <Box key={g[0]} title={g[0]} tone={["sand", "green", "pink"][i]}>
              <div>
                {
                  [
                    "Where we live, how we share chores and what makes a peaceful home.",
                    "Saving, giving and the things we feel comfortable sharing.",
                    "Family connections, travel and decisions about the future.",
                  ][i]
                }
              </div>
              {fields(g, [3, 3, 2])}
            </Box>
          ))}
          <Box className="sheet-wide" title="Before a big decision">
            <div className="readiness">
              {[
                "We can both say yes, no or not yet.",
                "Our actions show consistent respect.",
                "We understand the costs and options.",
              ].map((text) => (
                <CheckRow key={text} label={text} />
              ))}
            </div>
          </Box>
        </>,
      )}
      {page(
        8,
        "Set out the outcomes we both want. Choose practical actions and agree on who will take each step.",
        "goals-page",
        nums(3).map((i) => {
          const g = goals[i];
          return (
            <Box key={i} tone={["pink", "green", "sand"][i]}>
              <div className="goal-number">
                <h3>{two(i + 1)}</h3>
                {g && (
                  <b>
                    {g.period}  /  {pct(g.actions.map((a) => a.done))}% complete
                  </b>
                )}
              </div>
              <Ruled label="Our chosen goal" value={g?.title} />
              <Ruled label="Why it matters" value={g?.reason} />
              <Ruled
                label="Our lead actions"
                lines={4}
                value={g?.actions.map(leadLine).join("\n")}
              />
              <Ruled label="Who owns what" value={firstName(g?.owner)} />
              <Ruled
                label="Due date / evidence"
                value={
                  g &&
                  shortDate(g.date) +
                    " · " +
                    g.actions.filter((a) => a.done).length +
                    " of " +
                    g.actions.length +
                    " done"
                }
              />
            </Box>
          );
        }),
      )}
      {page(
        9,
        "Key dates, quarterly milestones and shared plans. Leave room for plans to change.",
        "roadmap-page",
        nums(4).map((i) => {
          const q = "Q" + (i + 1);
          const steps = goals.filter((g) => g.steps[i]).map((g) => g.steps[i]);
          return (
            <Box key={q} tone={tones[i]}>
              <h3>{q}</h3>
              <Ruled
                lines={3}
                value={[plan[q], ...steps].filter(Boolean).join("\n")}
                step={5.8}
              />
              {nums(3).map((j) => {
                const m = i * 3 + j;
                const dates = [
                  ...events
                    .filter((e) => monthOf(e.date) === m)
                    .map((e) => [e.date, eventLine(e)]),
                  ...goals
                    .filter((g) => monthOf(g.date) === m)
                    .map((g) => [
                      g.date,
                      shortDate(g.date) + " · Due " + g.title,
                    ]),
                ].sort(([a], [b]) => a.localeCompare(b));
                return (
                  <Box key={m}>
                    <Ruled
                      label={monthNames[m]}
                      value={dates.map((e) => e[1]).join("\n")}
                      lines={3}
                      step={6}
                    />
                  </Box>
                );
              })}
            </Box>
          );
        }),
      )}
      {[0, 1].map((i) => (
        <React.Fragment key={i}>
          {page(
            10 + i,
            (i === 0 ? "JANUARY TO JUNE" : "JULY TO DECEMBER") +
              "  /  A favourite moment each month. Add photos, tickets or little notes to remember the day.",
            "memory-page",
            nums(6).map((j) => {
              const m = i * 6 + j;
              return (
                <MemoryBox
                  month={m}
                  key={m}
                  entry={memories[m][0]}
                  picture={picture}
                />
              );
            }),
          )}
        </React.Fragment>
      ))}
      {page(
        12,
        (blank ? "Month __________" : name) +
          " 2027  /  Start with something good, then choose one small change to try next month.",
        "review-page",
        reflection.map((g, i) => (
          <Box
            key={g[0]}
            title={g[0]}
            tone={i === 3 ? "" : tones[i]}
            className={i === 3 ? "sheet-wide" : ""}
          >
            {i === 3 ? (
              <div className="two-fields">{fields(g, 2, checkin, 5.5)}</div>
            ) : (
              <>
                <div>
                  {
                    [
                      "What are we thankful for?",
                      "What felt right and what needs more care?",
                      "What could each of us do next?",
                    ][i]
                  }
                </div>
                {fields(g, 5, checkin, 6.4)}
              </>
            )}
          </Box>
        )),
      )}
      {page(
        13,
        "Look back on our favourite moments and leave a note for the two of us to read next year.",
        "end-page",
        <>
          <Box tone="pink">
            {picture(chosen("Year in review"), "Our favourite moment in 2027")}
            <Ruled label={yearEnd[0][1][1]} value={plan.Meaning} lines={4} />
          </Box>
          <Box>{fields(["", ...yearEnd[0].slice(2)], [3, 3, 8])}</Box>
        </>,
      )}
      {["All", "Memories", "January – June", "July – December"].includes(
        filter,
      ) &&
        nums(Math.ceil(extras.length / 6)).map((i) => (
          <Sheet
            page={14 + i}
            title="More moments together"
            tab="Memories"
            layout="memory-page"
            hint="More memories from our shared album."
            key={i}
          >
            {extras.slice(i * 6, i * 6 + 6).map((entry) => (
              <MemoryBox
                key={entry.id}
                entry={entry}
                month={monthOf(entry.date)}
                picture={picture}
              />
            ))}
          </Sheet>
        ))}
    </>
  );
}

// Measure at the fixed print width, independently of the screen preview scale.
// Keep a legible excerpt in the original sheet and reprint long answers in full.
function continuationPages(root) {
  const columns = [];
  const sample = document.createElement("div");
  sample.className = "continuation-text";
  sample.style.cssText = "position:absolute;visibility:hidden;width:120mm;";
  root.querySelector(".sheet").append(sample);
  for (const el of root.querySelectorAll(".rules")) {
    const overflow = el.scrollHeight > el.clientHeight + 1;
    el.classList.toggle("more", overflow);
    const text = el.textContent;
    if (!overflow) continue;
    const sheet = el.closest(".sheet");
    const card = el.closest(".sheet-box");
    const label = el.parentElement.querySelector(".tag")?.textContent;
    const title = [
      card?.querySelector("h3,.tag")?.textContent ||
        sheet.querySelector("h2")?.textContent,
      label,
    ]
      .filter((s, i, a) => s && a.indexOf(s) === i)
      .join(" · ");
    let remaining = Array.from(text);
    while (remaining.length) {
      let lo = 1,
        hi = Math.min(remaining.length, 3000);
      while (lo < hi) {
        const n = Math.ceil((lo + hi) / 2);
        sample.textContent = remaining.slice(0, n).join("");
        if (sample.offsetHeight <= 430) lo = n;
        else hi = n - 1;
      }
      if (lo < remaining.length) {
        const space = remaining.lastIndexOf(" ", lo - 1);
        if (space > lo * 0.75) lo = space + 1;
      }
      columns.push({
        title: "Sheet " + two(sheet.dataset.page) + "  /  " + title,
        text: remaining.splice(0, lo).join(""),
      });
    }
  }
  sample.remove();
  const start =
    Math.max(
      root.closest(".personal") ? 0 : 13,
      ...Array.from(root.querySelectorAll(".sheet:not(.continuation)"), (s) =>
        Number(s.dataset.page),
      ),
    ) + 1;
  return nums(Math.ceil(columns.length / 2)).map((i) => ({
    page: start + i,
    cols: columns.slice(i * 2, i * 2 + 2),
  }));
}

const personalTabs = [
  "Day",
  "Week",
  "Vision",
  "Life plan",
  "Goals",
  "Wellness",
  "Journal",
];
const dayHeading = (d) =>
  new Date(d + "T12:00").toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
function PersonalBook({
  data,
  day,
  monday,
  profile,
  storageSpace,
  db,
  Photo,
  filter,
  blank,
}) {
  const { tasks, goals, plan, photos, notes, days = {}, steps = {} } = data;
  const dates = nums(7).map((i) => {
    const date = new Date(monday + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() + i);
    return date.toISOString().slice(0, 10);
  });
  const events = [...data.events].sort((a, b) =>
    (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")),
  );
  const on = (arr, dt) => arr.filter((x) => x.date === dt);
  const tick = (x) => (x.done ? "✓ " : "○ ") + x.title;
  const list = (arr, format) => arr.map(format).join("\n");
  const habits = activeHabits(data.habits);
  const journal = notes[day] || {};
  const printDay = blank ? "Date __________________" : dayHeading(day);
  const when = blank
    ? "Week beginning __________________"
    : "Week of " + dayHeading(monday);
  const sections = [];
  function sheet(tab, title, hint, layout, children) {
    const number = sections.length + 1;
    if (filter === tab || (filter === "All" && tab !== "Journal")) {
      sections.push(
        <Sheet
          key={number}
          profile={profile}
          page={number}
          title={title}
          tab={tab}
          hint={hint}
          layout={layout}
        >
          {children}
        </Sheet>,
      );
    } else sections.push(null);
  }
  const entries = on(tasks, day);
  sheet(
    "Day",
    profile.firstName + "’s day",
    printDay,
    "personal-day",
    <>
      <Box tone="pink" title="My priorities">
        {nums(3).map((i) => {
          const t = entries.filter((x) => x.star)[i];
          return (
            <Ruled key={i} label={two(i + 1)} lines={4} value={t && tick(t)} />
          );
        })}
      </Box>
      <Box>
        <Ruled
          label="To-do list"
          lines={14}
          value={list(
            entries.filter((x) => !x.star),
            tick,
          )}
        />
        <Ruled label="Focus session" lines={3} />
      </Box>
      <Box tone="sand">
        <Ruled
          label="Schedule"
          lines={11}
          value={list(on(events, day), eventLine)}
        />
        <Ruled label="One thing to remember" lines={4} />
      </Box>
    </>,
  );
  sheet(
    "Week",
    "My week",
    when,
    "personal-week",
    <>
      {dates.map((dt, i) => (
        <Box
          title={
            blank || !dt.startsWith("2027")
              ? [
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                  "Sunday",
                ][i]
              : dayHeading(dt)
          }
          tone={i % 2 ? "" : "pink"}
          key={dt}
        >
          <Ruled
            label="Calendar"
            lines={3}
            step={6}
            value={list(on(events, dt), eventLine)}
          />
          <Ruled
            label="Tasks"
            lines={4}
            step={6}
            value={list(on(tasks, dt), tick)}
          />
        </Box>
      ))}
      <Box title="Next week" tone="sand">
        <Ruled label="Make time for" lines={7} />
      </Box>
    </>,
  );
  if (filter === "Vision collage") {
    const pages = collagePages(photos, data.board?.arrangement);
    if (!pages.length) pages.push([]);
    pages.forEach((entries, page) =>
      sheet(
        "Vision collage",
        "My vision board",
        profile.fullName + "  /  2027",
        "individual-collage",
        entries.length ? (
          <CollagePage
            entries={entries}
            page={page}
            owner={profile.firstName}
            {...{ data, storageSpace, db, Photo }}
          />
        ) : (
          <Box className="sheet-wide" title="Add photos or drawings here" />
        ),
      ),
    );
  } else
    for (let offset = 0; offset < Math.max(1, photos.length); offset += 6) {
      sheet(
        "Vision",
        "My vision board",
        profile.fullName + "  /  2027",
        "individual-vision",
        <>
          <Box tone="pink" className="sheet-wide">
            <Ruled
              label="My vision"
              lines={1}
              value={[
                data.board?.title,
                data.board?.motto || plan.Identity || plan.Values,
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          </Box>
          {nums(6).map((i) => {
            const x = photos[offset + i];
            return (
              <Box key={i}>
                <div className="photo-window">
                  {x?.path ? (
                    <Photo item={x} key={x.path} space={storageSpace} db={db} />
                  ) : (
                    <>
                      <Camera />
                      Photo or sketch
                    </>
                  )}
                </div>
                <Ruled lines={1} value={x?.title} />
              </Box>
            );
          })}
        </>,
      );
    }
  sheet(
    "Life plan",
    "My 2027 master plan",
    "What do I want this year to look like?",
    "personal-plan",
    [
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
      "Other intentions",
    ].map((key, i) => (
      <Box tone={i % 3 === 0 ? "pink" : i % 3 === 2 ? "sand" : ""} key={key}>
        <Ruled label={key} value={plan[key]} lines={4} />
      </Box>
    )),
  );
  for (let offset = 0; offset < Math.max(1, goals.length); offset += 3) {
    sheet(
      "Goals",
      "Goals & milestones",
      "My next actions and quarterly milestones.",
      "individual-goals",
      nums(3).map((i) => {
        const g = goals[offset + i];
        return (
          <Box
            key={i}
            title={
              "Goal " +
              two(offset + i + 1) +
              (g
                ? "  /  " +
                  g.period +
                  " · " +
                  pct(g.actions.map((a) => a.done)) +
                  "% done"
                : "")
            }
            tone={["pink", "", "sand"][i]}
          >
            <Ruled label="My goal" lines={2} value={g?.title} />
            <Ruled label="Why it matters" lines={2} value={g?.reason} />
            <Ruled
              label="Lead actions"
              lines={4}
              value={g && list(g.actions, leadLine)}
            />
            <Ruled
              label="Quarterly milestones"
              lines={4}
              value={
                g &&
                g.steps
                  .map((s, j) => (s ? "Q" + (j + 1) + " · " + s : ""))
                  .filter(Boolean)
                  .join("\n")
              }
            />
            <Ruled label="Due" lines={1} value={g && shortDate(g.date)} />
          </Box>
        );
      }),
    );
  }
  for (let offset = 0; offset < Math.max(habits.length, 1); offset += 6) {
    const rows = habits.slice(offset, offset + 6);
    sheet(
      "Wellness",
      "My weekly check-in",
      when,
      "personal-wellness",
      <>
        <Box
          title={offset ? "Daily rhythms, continued" : "Daily rhythms"}
          className="sheet-wide"
        >
          <table className={rows.length > 3 ? "many-habits" : undefined}>
            <thead>
              <tr>
                <th>Habit</th>
                {dates.map((dt, i) => (
                  <th key={dt}>
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ...rows,
                { id: "mood", label: "Mood" },
                { id: "steps", label: "Steps" },
              ].map(({ id, label }) => (
                <tr key={id}>
                  <th>{label}</th>
                  {dates.map((dt) => (
                    <td key={dt}>
                      {!dt.startsWith("2027")
                        ? ""
                        : id === "mood"
                          ? days[dt]?.mood
                          : id === "steps"
                            ? steps[dt]?.count
                            : days[dt]?.[id]
                              ? "✓"
                              : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
        <Box tone="pink">
          <Ruled label="What helped me this week?" lines={6} />
        </Box>
        <Box tone="sand">
          <Ruled label="What will I make space for?" lines={6} />
        </Box>
      </>,
    );
  }
  sheet(
    "Journal",
    "My private journal",
    printDay + "  /  Personal only",
    "personal-journal",
    <>
      <Box tone="pink">
        <Ruled label="Gratitude" lines={8} value={journal.Gratitude} />
        <Ruled label="I AM" lines={8} value={journal["I AM"]} />
      </Box>
      <Box>
        <Ruled label="Reflection" lines={17} value={journal.Reflection} />
      </Box>
      <Box tone="sand">
        <Ruled
          label="How I felt"
          lines={5}
          value={[
            days[day]?.mood,
            ...(days[day]?.feelings || []),
            days[day]?.moodNote,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
        <Ruled
          label="Weekly review"
          lines={10}
          value={notes["Review " + monday]}
        />
      </Box>
    </>,
  );
  return sections;
}

export default function PrintBook({
  data,
  day,
  monday,
  Photo,
  db,
  profile,
  storageSpace,
}) {
  const Book = profile ? PersonalBook : Workbook;
  const [filter, choose] = useState("All"),
    [blank, setBlank] = useState(false),
    [extra, setExtra] = useState([]),
    [count, setCount] = useState(0),
    [pending, wait] = useState(false);
  const root = useRef(null);
  useLayoutEffect(() => {
    const el = root.current;
    function resize() {
      el.style.setProperty(
        "--scale",
        el.clientWidth / el.querySelector(".sheet").offsetWidth,
      );
    }
    const observer = new ResizeObserver(resize);
    resize();
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const el = root.current;
    let live = true;
    function measure() {
      if (!live) return;
      const pages = continuationPages(el);
      setExtra(pages);
      setCount(
        el.querySelectorAll(".sheet:not(.continuation)").length + pages.length,
      );
    }
    measure();
    document.fonts.ready.then(measure);
    return () => {
      live = false;
    };
  }, [filter, blank, day, data]);
  async function print() {
    wait(true);
    try {
      await document.fonts.ready;
      const el = root.current;
      if (!el) return;
      const limit = Date.now() + 6000;
      while (el.querySelector("[data-loading-photo]") && Date.now() < limit)
        await new Promise((resolve) => setTimeout(resolve, 100));
      const results = await Promise.allSettled(
        Array.from(el.querySelectorAll("img"), (img) => img.decode()),
      );
      if (
        (el.querySelector(".photo-window small, .clipping small") ||
          results.some((r) => r.status === "rejected")) &&
        !confirm("Some photos are unavailable. Print without those images?")
      )
        return;
      if (root.current === el) window.print();
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div className="controls book-controls">
        <div>
          <select
            aria-label="Print section"
            disabled={pending}
            value={filter}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="All">
              {profile ? "All except journal" : "All sheets"}
            </option>
            {!profile &&
              Object.keys(groups).map((s) => <option key={s}>{s}</option>)}
            {profile && <option value="Vision collage">Vision collage</option>}
            <optgroup label="Individual sheets">
              {profile
                ? personalTabs.map((tab) => (
                    <option key={tab} value={tab}>
                      {tab === "Journal" ? "Private journal only" : tab}
                    </option>
                  ))
                : index.map(([label], i) => (
                    <option value={label} key={label}>
                      {two(i + 1)}  {label}
                    </option>
                  ))}
            </optgroup>
          </select>
          <label>
            <input
              type="checkbox"
              disabled={pending}
              checked={blank}
              onChange={(e) => setBlank(e.target.checked)}
            />{" "}
            Blank copy
          </label>
        </div>
        <button className="primary" onClick={print} disabled={pending}>
          <Printer />
          {pending ? "Preparing…" : "Print / Save PDF"}
        </button>
      </div>
      <div className="print-note" role="status">
        {profile && (
          <p>
            {profile.fullName} ·{" "}
            {filter === "Journal"
              ? "Private entry and mood notes will print."
              : "Journal entries and mood notes are excluded."}
          </p>
        )}
        <b>
          {count} {count === 1 ? "sheet" : "sheets"} · A4 landscape · 297 × 210
          mm
        </b>
          Print at 100% with browser headers and footers off.{" "}
        {extra.length > 0 && "Long entries continue in full on extra sheets."}
      </div>
      <div className="paper" ref={root}>
        <Book
          {...{ day, monday, db, Photo, filter, blank, profile, storageSpace }}
          data={
            blank
              ? {
                  plan: {},
                  goals: [],
                  tasks: [],
                  events: [],
                  photos: [],
                  notes: {},
                }
              : data
          }
        />
        {extra.map(({ page, cols }) => (
          <Sheet
            page={page}
            key={page}
            profile={profile}
            title={profile ? "My notes" : "Our notes"}
            layout="continuation"
            tab="Review"
            hint="Full entries from the marked spaces in our planner."
          >
            {cols.map((col, j) => (
              <Box key={j} title={col.title}>
                <div className="continuation-text">{col.text}</div>
              </Box>
            ))}
          </Sheet>
        ))}
      </div>
    </>
  );
}
