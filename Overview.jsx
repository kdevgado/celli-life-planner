import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowUp,
  Check,
  EyeOff,
  ListChecks,
  ChevronDown,
  GripVertical,
  RotateCcw,
  CloudSun,
  Heart,
  Sparkle,
  Plus,
  Volume2,
  VolumeX,
} from "lucide-react";
import { soundsEnabled, setSounds, prepareSounds, sound } from "./layoutSounds";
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
  // Leave existing personal layouts intact. Their owners can opt in to goals.
  if (
    !shared &&
    Array.isArray(saved?.order) &&
    !saved.order.includes("goals") &&
    !hidden.includes("goals")
  )
    hidden.push("goals");
  // Earlier layouts stored "off" as a placement. Keep visibility separate
  // so bringing Weather back also restores its position in the greeting or grid.
  if (!shared && saved?.weather === "off" && !hidden.includes("weather"))
    hidden.push("weather");
  return {
    order,
    hidden,
    weather: shared ? "off" : saved?.weather === "card" ? "card" : "banner",
  };
}

const noMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const neverAnimate = () => false;
// The stationary slots are the drop targets. Only their contents move.
function hitTest(args) {
  if (!args.pointerCoordinates) return closestCenter(args);
  const hits = pointerWithin(args);
  if (hits.length) return hits;
  const { x, y } = args.pointerCoordinates;
  const nearest = closestCenter(args)[0];
  if (!nearest) return [];
  const r = args.droppableRects.get(nearest.id);
  return r &&
    x >= r.left - 12 &&
    x <= r.right + 12 &&
    y >= r.top - 12 &&
    y <= r.bottom + 12
    ? [nearest]
    : [];
}

function Sprinkles({ serial }) {
  return (
    <div key={serial} className="sprinkles" aria-hidden="true">
      {[Sparkle, Heart, Sparkle, Heart, Sparkle].map((Mark, i) => (
        <Mark
          key={i}
          style={{
            "--angle": (i - 2) * 36 + "deg",
            "--lag": (i % 2) * 42 + "ms",
          }}
        />
      ))}
    </div>
  );
}

function Tile({
  id,
  block,
  editing,
  index,
  total,
  move,
  hide,
  dragging,
  landing,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    isDragging,
    isOver,
  } = useSortable({
    id,
    disabled: !editing,
    animateLayoutChanges: neverAnimate,
  });
  const offset =
    transform && isDragging && matchMedia("(max-width:690px)").matches
      ? { ...transform, x: 0 }
      : transform;
  return (
    <div
      ref={setNodeRef}
      className={
        "overview-tile" +
        (isDragging ? " lifted" : "") +
        (isOver && dragging ? " receiving" : "")
      }
      data-block={id}
    >
      {editing && dragging && (
        <div className="drop-slot" aria-hidden="true">
          {isOver && (
            <>
              <Heart />
              Drop here
            </>
          )}
        </div>
      )}
      <div
        className="tile-motion"
        style={{
          transform: dragging ? CSS.Translate.toString(offset) : undefined,
        }}
      >
        <div className="tile-surface">
          {editing && (
            <div className="tile-tools">
              <button
                type="button"
                className="tile-grip"
                ref={setActivatorNodeRef}
                {...attributes}
                {...listeners}
                aria-label={"Drag " + block.label}
              >
                <GripVertical />
                <span
                  aria-hidden="true"
                  data-number={String(index + 1).padStart(2, "0")}
                />
              </button>
              <button
                type="button"
                title="Move earlier"
                aria-label={"Move " + block.label + " up"}
                disabled={index === 0}
                onClick={() => move(index, index - 1)}
              >
                <ArrowUp />
              </button>
              <button
                type="button"
                title="Move later"
                aria-label={"Move " + block.label + " down"}
                disabled={index === total - 1}
                onClick={() => move(index, index + 1)}
              >
                <ArrowDown />
              </button>
              <button
                type="button"
                title="Hide block"
                aria-label={"Hide " + block.label}
                onClick={hide}
              >
                <EyeOff />
              </button>
            </div>
          )}
          <div inert={editing} className="tile-content">
            {block.card}
          </div>
          {editing && (
            <div
              className="tile-drag-pad"
              aria-hidden="true"
              onTouchStart={listeners?.onTouchStart}
              onMouseDown={listeners?.onMouseDown}
            />
          )}

          {editing && landing && !dragging && <Sprinkles serial={landing} />}
        </div>
      </div>
    </div>
  );
}

export function OverviewGrid({
  layout,
  blocks,
  editing,
  shared,
  owner,
  change,
  save,
  cancel,
  busy,
  msg,
}) {
  const grid = useRef(null);
  const heading = useRef(null);
  const [choosing, setChoosing] = useState(false);
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  const [landing, land] = useState(null);
  const [notice, say] = useState("");
  const [saved, confirmSave] = useState(false);
  const [audio, toggleAudio] = useState(soundsEnabled);
  const snapshot = useRef(null);
  const serial = useRef(0);
  const { order, hidden, weather } = layout;
  const eligible = order.filter((id) => id !== "weather" || weather === "card");
  const items = eligible.filter((id) => !hidden.includes(id));
  const parked = order.filter((id) => hidden.includes(id));
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 155, tolerance: 9 },
      bypassActivationConstraint: ({ event }) =>
        !!event.target.closest?.(".tile-grip"),
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  // Keep ordinary dashboard tiles packed to the height of their live contents.
  useLayoutEffect(() => {
    if (editing) return;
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
  }, [editing, items.join()]);
  function snapshotPositions() {
    if (noMotion()) return;
    snapshot.current = new Map(
      [...grid.current.children].map((el) => [
        el.dataset.block,
        el.querySelector(".tile-motion").getBoundingClientRect(),
      ]),
    );
  }
  // Settle from the precise point where the pointer let go. Button moves,
  // restores and resets use the same motion as drops.
  useLayoutEffect(() => {
    if (!snapshot.current) return;
    const previous = snapshot.current;
    snapshot.current = null;
    if (!editing || noMotion()) return;
    for (const el of grid.current.children) {
      const before = previous.get(el.dataset.block);
      const mover = el.querySelector(".tile-motion");
      if (!mover.animate) continue;
      for (const animation of mover.getAnimations()) animation.cancel();
      const after = el.getBoundingClientRect();
      const dx = before ? before.left - after.left : 0;
      const dy = before ? before.top - after.top : 0;
      const selected = landing?.id === el.dataset.block;
      if (selected || dx || dy || !before) {
        mover.animate(
          [
            {
              transform:
                "translate(" +
                dx +
                "px," +
                dy +
                "px) scale(" +
                (before ? 1 : 0.91) +
                ")",
              opacity: before ? 1 : 0,
            },
            {
              transform: "translate(0,0) scale(" + (selected ? 0.978 : 1) + ")",
              offset: 0.67,
              opacity: 1,
            },
            {
              transform: "scale(" + (selected ? 1.012 : 1) + ")",
              offset: 0.86,
            },
            { transform: "scale(1)" },
          ],
          {
            duration: selected ? 360 : 260,
            easing: "cubic-bezier(.2,.75,.32,1)",
          },
        );
      }
    }
  }, [items.join(), hidden.join(), weather, editing, drag, landing]);
  useEffect(() => {
    if (!editing || busy) return;
    confirmSave(false);
    setChoosing(false);
    say("");
    land(null);
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    const escape = (e) => {
      if (
        e.key === "Escape" &&
        !dragRef.current &&
        !e.defaultPrevented &&
        !busy &&
        !e.target.closest?.("select")
      )
        cancel();
    };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [editing, busy]);
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => confirmSave(false), 1900);
    return () => clearTimeout(t);
  }, [saved]);
  function settle(id) {
    land({ id, serial: ++serial.current });
  }
  function move(from, to) {
    if (from < 0 || to < 0 || from === to) return;
    snapshotPositions();
    const moved = arrayMove(items, from, to);
    let index = 0;
    change({
      ...layout,
      order: order.map((id) => (items.includes(id) ? moved[index++] : id)),
    });
    settle(items[from]);
    sound("drop");
    say(
      blocks[items[from]].label +
        " moved to position " +
        (to + 1) +
        " of " +
        items.length,
    );
  }
  function toggle(id) {
    snapshotPositions();
    const shown = hidden.includes(id);
    change({
      ...layout,
      hidden: shown ? hidden.filter((key) => key !== id) : [...hidden, id],
    });
    if (shown) settle(id);
    sound(shown ? "reveal" : "hide");
    say(blocks[id].label + (shown ? " shown" : " hidden"));
  }
  function chooseAll(show) {
    snapshotPositions();
    change({ ...layout, hidden: show ? [] : order });
    sound(show ? "reveal" : "hide");
    say(show ? "All blocks shown" : "All blocks hidden");
  }
  function setWeather(value) {
    if (value === "off") return toggle("weather");
    snapshotPositions();
    change({
      ...layout,
      hidden: hidden.filter((id) => id !== "weather"),
      weather: value,
    });
    if (value === "card") settle("weather");
    sound(value === "card" ? "reveal" : "hide");
    say("Weather placement updated");
  }
  function finish({ active, over }) {
    dragRef.current = null;
    setDrag(null);
    if (over && active.id !== over.id)
      move(items.indexOf(active.id), items.indexOf(over.id));
    else {
      snapshotPositions();
      say("Position unchanged");
    }
  }
  async function apply() {
    if (await save()) {
      sound("save");
      confirmSave(true);
    }
  }
  return (
    <>
      {editing && (
        <section className="layout-editor" aria-label="Customize overview">
          <div className="layout-bar">
            <div className="layout-title">
              <small>
                {shared ? "Us · Shared layout" : owner + " · Personal layout"}
              </small>
              <h1 tabIndex={-1} ref={heading}>
                Arrange your {shared ? "space" : "day"}
              </h1>
            </div>
            <button
              className="sound-toggle"
              aria-label={audio ? "Sound on" : "Sound off"}
              aria-pressed={audio}
              title={audio ? "Mute layout sounds" : "Enable layout sounds"}
              onClick={() => {
                setSounds(!audio);
                toggleAudio(!audio);
              }}
            >
              {audio ? <Volume2 /> : <VolumeX />}
              <span>Sound {audio ? "on" : "off"}</span>
            </button>
            <div className="layout-actions">
              <button
                className="reset-layout"
                aria-label="Reset layout"
                title="Reset layout"
                onClick={() => {
                  snapshotPositions();
                  change(overviewLayout(blocks, null, shared));
                  sound("reveal");
                  say("Default layout restored. Save to keep it.");
                }}
              >
                <RotateCcw />
                <span>Reset layout</span>
              </button>
              <button onClick={cancel}>Cancel</button>
              <button className="primary" onClick={apply}>
                <Check />
                {busy ? "Saving…" : "Save layout"}
              </button>
            </div>
          </div>
          <div className="layout-options">
            <button
              className="pick-blocks"
              aria-expanded={choosing}
              aria-controls="block-choices"
              onClick={() => setChoosing(!choosing)}
            >
              <ListChecks /> Choose blocks <ChevronDown />
            </button>
            <p>
              Drag a card or use its arrows to move it.{" "}
              {shared
                ? "Changes apply to both of you."
                : "Hide a card to set it aside."}
            </p>
            {!shared && (
              <label className="weather-choice">
                <CloudSun />
                Weather
                <select
                  aria-label="Weather placement"
                  value={hidden.includes("weather") ? "off" : weather}
                  onChange={(e) => setWeather(e.target.value)}
                >
                  <option value="banner">In greeting</option>
                  <option value="card">As a block</option>
                  <option value="off">Hidden</option>
                </select>
              </label>
            )}
          </div>
          <section
            id="block-choices"
            className="block-picker"
            hidden={!choosing}
            aria-label="Block visibility"
          >
            <div className="picker-head">
              <div>
                <h2>
                  {order.length - hidden.length} of {order.length} selected
                </h2>
                <small>
                  Uncheck a block to hide it. Your entries stay saved.
                </small>
              </div>
              <button onClick={() => chooseAll(true)} disabled={!hidden.length}>
                Show all
              </button>
              <button
                onClick={() => chooseAll(false)}
                disabled={hidden.length === order.length}
              >
                Hide all
              </button>
            </div>
            <div className="picker-grid">
              {order.map((id) => {
                const { label, icon: Icon } = blocks[id];
                return (
                  <label key={id} className="line">
                    <Icon />
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={!hidden.includes(id)}
                      onChange={() => toggle(id)}
                    />
                  </label>
                );
              })}
            </div>
          </section>
          {!choosing && parked.length > 0 && (
            <div className="parked">
              <small>Hidden</small>
              {parked.map((id) => (
                <button
                  key={id}
                  aria-label={"Show " + blocks[id].label}
                  onClick={() => toggle(id)}
                >
                  <Plus />
                  {blocks[id].label}
                </button>
              ))}
            </div>
          )}
          <div className="layout-notice" role="status">
            {notice}
          </div>
          {msg}
        </section>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={hitTest}
        onDragStart={({ active }) => {
          dragRef.current = active.id;
          setDrag(active.id);
          land(null);
          sound("lift");
        }}
        onDragOver={({ active, over }) => {
          if (over && active.id !== over.id) sound("tick");
        }}
        onDragEnd={finish}
        onDragCancel={({ active }) => finish({ active })}
      >
        <SortableContext
          items={items}
          strategy={rectSortingStrategy}
          disabled={!editing}
        >
          <div
            ref={grid}
            className={
              "overview-grid" +
              (editing ? " arranging" : "") +
              (drag ? " sorting" : "")
            }
            onPointerDownCapture={editing ? prepareSounds : undefined}
            onKeyDownCapture={editing ? prepareSounds : undefined}
          >
            {items.map((id, index) => (
              <Tile
                key={id}
                id={id}
                block={blocks[id]}
                editing={editing}
                index={index}
                total={items.length}
                move={move}
                hide={() => toggle(id)}
                dragging={!!drag}
                landing={landing?.id === id ? landing.serial : null}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {!items.length && (
        <section className="card full empty-layout">
          <ListChecks aria-hidden="true" />
          <h2>No cards on this overview</h2>
          <p>
            {editing
              ? "Select a block above to bring it back."
              : "Open Customize and choose the blocks you’d like to see."}
          </p>
        </section>
      )}
      {saved && !editing && (
        <div role="status" className="saved-layout">
          <Heart />
          Layout saved
          <Sprinkles serial={serial.current} />
        </div>
      )}
    </>
  );
}
