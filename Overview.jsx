import React, { useLayoutEffect, useRef, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Check,
  GripVertical,
  RotateCcw,
  CloudSun,
  PanelsTopLeft,
} from "lucide-react";
import "./overview.css";

// Only stable block IDs are persisted. Newly added blocks appear automatically.
export function overviewLayout(blocks, saved, shared) {
  const all = Object.keys(blocks);
  const valid = (keys) =>
    Array.isArray(keys)
      ? [...new Set(keys.filter((k) => all.includes(k)))]
      : [];
  const order = [...new Set([...valid(saved?.order), ...all])];
  const hidden = valid(saved?.hidden);
  const weather = shared
    ? "off"
    : ["card", "off"].includes(saved?.weather)
      ? saved.weather
      : "banner";
  const active = order.filter((id) => id !== "weather" || weather === "card");
  return {
    order,
    hidden: active.every((id) => hidden.includes(id)) ? [] : hidden,
    weather,
  };
}

export function OverviewGrid({ layout, blocks }) {
  const grid = useRef(null);
  // Rows follow live card heights, including expanded moods and growing task lists.
  useLayoutEffect(() => {
    const root = grid.current;
    function measure(el) {
      el.style.gridRowEnd =
        "span " + Math.max(1, Math.ceil(el.getBoundingClientRect().height / 2));
    }
    const sizes = new ResizeObserver((entries) =>
      entries.forEach(({ target }) => measure(target)),
    );
    for (const el of root.children) {
      measure(el);
      sizes.observe(el);
    }
    return () => sizes.disconnect();
  }, [layout.order.join(), layout.hidden.join(), layout.weather]);
  return (
    <div ref={grid} className="overview-grid">
      {layout.order.map((id) => {
        if (
          layout.hidden.includes(id) ||
          (id === "weather" && layout.weather !== "card")
        )
          return null;
        return (
          <div className="overview-tile" key={id} data-block={id}>
            {blocks[id].card}
          </div>
        );
      })}
    </div>
  );
}

function Row({ id, item, index, total, hide, hidden, move, onlyVisible }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  const Icon = item.icon;
  return (
    <li
      ref={setNodeRef}
      data-layout-id={id}
      className={
        "layout-row" +
        (isDragging ? " dragging" : "") +
        (hidden ? " concealed" : "")
      }
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        ref={setActivatorNodeRef}
        className="layout-handle"
        {...attributes}
        {...listeners}
        aria-label={"Drag " + item.label}
      >
        <GripVertical />
      </button>
      <span className="layout-icon">
        <Icon />
      </span>
      <span className="layout-label">
        {item.label}
        {hidden && <small>Hidden</small>}
      </span>
      <button
        aria-label={"Move " + item.label + " up"}
        disabled={index === 0}
        onClick={() => move(index, index - 1)}
      >
        <ArrowUp />
      </button>
      <button
        aria-label={"Move " + item.label + " down"}
        disabled={index === total - 1}
        onClick={() => move(index, index + 1)}
      >
        <ArrowDown />
      </button>
      <button
        className="layout-eye"
        disabled={!hidden && onlyVisible}
        aria-label={(hidden ? "Show " : "Hide ") + item.label}
        onClick={hide}
      >
        {hidden ? <EyeOff /> : <Eye />}
      </button>
    </li>
  );
}

export function LayoutEditor({
  layout,
  blocks,
  shared,
  change,
  save,
  cancel,
  busy,
  msg,
  owner,
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const [notice, say] = useState("");
  const { order, hidden, weather } = layout;
  const items = order.filter((id) => id !== "weather" || weather === "card");
  const count = items.filter((id) => !hidden.includes(id)).length;
  function move(from, to) {
    if (from === to || from < 0 || to < 0) return;
    const next = arrayMove(items, from, to);
    change({
      ...layout,
      order: [...next, ...order.filter((id) => !items.includes(id))],
    });
    say(
      blocks[items[from]].label +
        " moved to position " +
        (to + 1) +
        " of " +
        items.length,
    );
  }
  function toggle(id) {
    const shown = hidden.includes(id);
    change({
      ...layout,
      hidden: shown ? hidden.filter((key) => key !== id) : [...hidden, id],
    });
    say(blocks[id].label + (shown ? " shown" : " hidden"));
  }
  function setWeather(value) {
    const next = hidden.filter((id) => id !== "weather");
    if (
      value !== "card" &&
      items.every((id) => id === "weather" || hidden.includes(id))
    ) {
      say("Show another block before removing weather from the grid.");
      return;
    }
    change({ ...layout, hidden: next, weather: value });
    say("Weather placement updated");
  }
  return (
    <div className="layout-editor">
      <small className="layout-kicker">
        <PanelsTopLeft />
        {shared ? "Us · Shared layout" : owner + " · Personal layout"}
      </small>
      <h2 id="dialog-title">Customize overview</h2>
      <p>
        Drag a handle or use the arrows to reorder blocks. Hiding a block keeps
        its data.{shared ? " Changes apply to both of you." : ""}
      </p>
      <fieldset disabled={busy}>
        {!shared && (
          <label className="weather-choice">
            <CloudSun />
            Weather
            <select
              aria-label="Weather placement"
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
            >
              <option value="banner">In greeting</option>
              <option value="card">As a block</option>
              <option value="off">Hidden</option>
            </select>
          </label>
        )}
        <div className="layout-meta">
          <small>
            {count} of {items.length} visible
          </small>
          <button
            onClick={() => {
              change(overviewLayout(blocks, null, shared));
              say("Default layout restored. Save to keep it.");
            }}
          >
            <RotateCcw />
            Reset layout
          </button>
        </div>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={({ active, over }) => {
            if (over) move(items.indexOf(active.id), items.indexOf(over.id));
          }}
        >
          <SortableContext items={items} strategy={verticalListSortingStrategy}>
            <ol className="layout-list">
              {items.map((id, index) => (
                <Row
                  key={id}
                  id={id}
                  index={index}
                  item={blocks[id]}
                  total={items.length}
                  hidden={hidden.includes(id)}
                  onlyVisible={count === 1}
                  hide={() => toggle(id)}
                  move={move}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
        <div className="layout-notice" role="status">
          {notice}
        </div>
        {msg}
        <div className="layout-actions">
          <button onClick={cancel}>Cancel</button>
          <button className="primary" onClick={save}>
            <Check />
            {busy ? "Saving…" : "Save layout"}
          </button>
        </div>
      </fieldset>
    </div>
  );
}
