import React, { useEffect, useRef, useState } from "react";
import { Check, Heart, Pencil, Sparkles, Star } from "lucide-react";
import "./reflections.css";

const lists = {
  gratitudes: {
    label: "Gratitude",
    title: (shared) => (shared ? "We’re grateful for…" : "I’m grateful for…"),
    editorTitle: (shared) =>
      shared ? "5 things we’re grateful for" : "5 things I’m grateful for",
    field: "Gratitude",
    icon: Heart,
    mark: Heart,
    prompts: [
      "A little joy",
      "Someone who helped",
      "A moment of peace",
      "Something learned",
      "A lovely surprise",
    ],
  },
  affirmations: {
    label: "I am affirmations",
    title: () => "“I am” affirmations",
    editorTitle: () => "5 “I am” affirmations",
    field: "Affirmation",
    icon: Sparkles,
    mark: Star,
    prompts: Array(5).fill("I am…"),
  },
};

function entries(log, kind) {
  return lists[kind].prompts.map((_, i) => log[kind]?.[i] ?? "");
}

// Accept a full affirmation or the words that follow “I am”.
function tidy(value, kind) {
  const text = value.trim();
  if (kind !== "affirmations" || !text) return text;
  const rest = text.replace(/^(?:i\s+am|i[’']m)(?:\s+|$)/i, "").trim();
  return rest ? "I am " + rest : "";
}

export function reflectionBlocks(log, shared, open) {
  return Object.fromEntries(
    Object.entries(lists).map(([kind, list]) => {
      const lines = entries(log, kind);
      const { icon: Icon, mark: Mark } = list;
      const edit = (index) => open({ type: "reflections", kind, index });
      const count = lines.filter(Boolean).length;
      const firstBlank = lines.indexOf("");
      return [
        kind,
        {
          label: list.label,
          icon: Icon,
          card: (
            <section
              className={"card daily-list " + kind}
              aria-label={list.label}
            >
              <header>
                <h2>
                  <Icon />
                  {list.title(shared)}
                </h2>
                <button
                  aria-label={"Edit " + list.label + ", " + count + " / 5"}
                  onClick={() => edit(firstBlank < 0 ? 0 : firstBlank)}
                >
                  <span>{count} / 5</span>
                  <Pencil />
                </button>
              </header>
              <ol>
                {lines.map((text, i) => (
                  <li key={i}>
                    <button
                      className={"daily-row" + (text ? " filled" : "")}
                      onClick={() => edit(i)}
                      title={"Edit " + list.field.toLowerCase() + " " + (i + 1)}
                    >
                      <span className="entry-number">{i + 1}</span>{" "}
                      <span>{text || list.prompts[i]}</span>
                      <Mark aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          ),
        },
      ];
    }),
  );
}

export function ReflectionEditor({
  modal,
  shared,
  owner,
  dateLabel,
  log,
  record,
  busy,
  msg,
  cancel,
}) {
  const { kind, index } = modal;
  const list = lists[kind];
  const [lines, setLines] = useState(() => entries(log, kind));
  const inputs = useRef([]);
  const clean = lines.map((value) => tidy(value, kind));
  useEffect(() => {
    // Wait until the parent dialog has called showModal before moving focus.
    const handle = requestAnimationFrame(() => inputs.current[index]?.focus());
    return () => cancelAnimationFrame(handle);
  }, [index]);
  function submit(event) {
    event.preventDefault();
    record({ [kind]: clean });
  }
  return (
    <form className="reflection-editor" onSubmit={submit}>
      <h2 id="dialog-title">{list.editorTitle(shared)}</h2>
      <small>
        {owner} · {dateLabel}
        {shared && " · Shared with both of you"}
      </small>
      <fieldset disabled={busy}>
        {lines.map((text, i) => (
          <label className="line" key={i}>
            <span className="entry-number" aria-hidden="true">
              {i + 1}
            </span>
            <input
              aria-label={list.field + " " + (i + 1)}
              ref={(node) => {
                inputs.current[i] = node;
              }}
              placeholder={list.prompts[i]}
              value={text}
              enterKeyHint={i < 4 ? "next" : "done"}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && i < 4) {
                  e.preventDefault();
                  inputs.current[i + 1].focus();
                }
              }}
              onChange={(event) =>
                setLines(
                  lines.map((v, j) => (j === i ? event.target.value : v)),
                )
              }
            />
          </label>
        ))}
        {msg}
        <header>
          <small aria-live="polite">{clean.filter(Boolean).length} / 5</small>
          <button type="button" onClick={cancel}>
            Cancel
          </button>
          <button className="primary">
            <Check />
            {busy ? "Saving…" : "Save"}
          </button>
        </header>
      </fieldset>
    </form>
  );
}
