import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Clock3,
  Images,
  Moon,
  Pause,
  Pencil,
  Play,
  Plus,
  Sun,
} from "lucide-react";
import { illustration } from "./scenery";

const scenes = {
  pond: "Koi pond",
  meadow: "Flower meadow",
  lake: "Still lake",
  snow: "Snow village",
};
const lights = {
  auto: [Clock3, "Auto"],
  day: [Sun, "Day"],
  night: [Moon, "Night"],
};
function sceneChoice(value) {
  return {
    scene: Object.hasOwn(scenes, value?.scene) ? value.scene : "pond",
    light: Object.hasOwn(lights, value?.light) ? value.light : "auto",
  };
}
function night(light, hour) {
  return light === "auto" ? hour < 6 || hour >= 19 : light === "night";
}
function useReduced() {
  const [reduced, set] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => set(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

const pauseKey = "our-life:pause-scenes";
function pausedSetting() {
  try {
    return localStorage.getItem(pauseKey) === "yes";
  } catch {
    return false;
  }
}

function Art({ scene, dark, cool, paused = true, canvasRef }) {
  const fallback = useRef(null);
  const ref = canvasRef || fallback;
  const elapsed = useRef(0);
  const stopped = useRef(paused),
    syncAnimation = useRef(null);
  useLayoutEffect(() => {
    stopped.current = paused;
    syncAnimation.current?.();
  }, [paused]);
  useLayoutEffect(() => {
    const canvas = ref.current;
    let art,
      frame,
      last = 0,
      visible = false;
    function resize() {
      art = illustration(canvas, scene, dark, cool);
      art?.draw(elapsed.current);
    }
    function animate(now) {
      if (!last) last = now;
      if (now - last >= 1000 / 30 - 1) {
        elapsed.current += Math.min(0.08, (now - last) / 1000);
        last = now;
        art?.draw(elapsed.current);
      }
      frame = requestAnimationFrame(animate);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!stopped.current && visible && !document.hidden)
        frame = requestAnimationFrame(animate);
    }
    syncAnimation.current = sync;
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(canvas);
    const splash = (event) => {
      if (stopped.current || !art) return;
      const { left, top } = canvas.getBoundingClientRect();
      art.touch(event.detail.x - left, event.detail.y - top, elapsed.current);
    };
    canvas.addEventListener("splash", splash);
    document.addEventListener("visibilitychange", sync);
    return () => {
      syncAnimation.current = null;
      sizes.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("splash", splash);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [scene, dark, cool, ref]);
  return (
    <canvas key={scene + dark} ref={ref} aria-hidden="true" data-art={scene} />
  );
}

export function SceneEditor({ saved, cool, shared, save, msg, busy }) {
  const [choice, set] = useState(() => sceneChoice(saved));
  const dark = night(choice.light, new Date().getHours());
  return (
    <form
      className="scene-editor"
      onSubmit={(e) => {
        e.preventDefault();
        save(choice);
      }}
    >
      <h2 id="dialog-title">Choose a scene</h2>
      <p>
        {shared
          ? "This scene appears for both of you in Us."
          : "Set the view for your personal Overview."}
      </p>
      <fieldset disabled={busy}>
        <div className="scene-options">
          {Object.entries(scenes).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={choice.scene === id}
              onClick={() => set({ ...choice, scene: id })}
            >
              <Art scene={id} dark={dark} cool={cool} />
              <span>
                {label}
                {choice.scene === id && <Check />}
              </span>
            </button>
          ))}
        </div>
        <div className="scene-light" role="group" aria-label="Lighting">
          {Object.entries(lights).map(([id, [Icon, label]]) => (
            <button
              type="button"
              key={id}
              aria-pressed={choice.light === id}
              onClick={() => set({ ...choice, light: id })}
            >
              <Icon />
              {label}
            </button>
          ))}
        </div>
        <small>
          Auto follows your device clock. Day starts at 6 am and night starts at
          7 pm.
        </small>
        {msg}
        <header>
          <button className="primary">
            <Check />
            {busy ? "Saving…" : "Save scene"}
          </button>
        </header>
      </fieldset>
    </form>
  );
}

function Emblem({ scene, done }) {
  return (
    <svg className="scene-emblem" viewBox="-36 -36 72 72" aria-hidden="true">
      {scene === "pond" && (
        <g transform="rotate(-28)">
          <path fill="#286b5b" d="M2 3 29-1A30 27 0 1 0 29 9Z" />
          <path
            fill="#64a885"
            stroke="#a4ceb0"
            strokeWidth="1"
            d="M0 0 29-5A30 27 0 1 0 29 6Z"
          />
          {[40, 80, 120, 160, 200, 240, 280, 320].map((angle) => (
            <path
              key={angle}
              transform={"rotate(" + angle + ")"}
              d="M0 0 23 0"
              stroke="#96c4a0"
              strokeWidth=".9"
            />
          ))}
          <circle cx="-18" cy="-11" r="2" fill="#d5f5da" />
        </g>
      )}
      {scene === "meadow" && (
        <g fill="#26604f">
          <path
            d="M0 34Q3 18 0 0"
            fill="none"
            stroke="#245444"
            strokeWidth="3"
          />
          <path d="M0 28Q3 15 23 13 Q18 28 0 28 M1 23 Q-7 8 -19 9 Q-15 26 1 23" />
        </g>
      )}
      {scene === "pond" || scene === "meadow" ? (
        <g className="scene-bloom">
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={"rotate(" + i * 40 + ")"}>
              <ellipse
                ry="12"
                rx="6.4"
                cy="-12"
                fill={i % 2 ? "#ffd0dd" : "#ffe1ea"}
                stroke="#ffeaf1"
                strokeWidth=".55"
              />
              <ellipse
                ry="9"
                rx="4.8"
                cy="-8"
                fill="#fffaf0"
                transform="rotate(22)"
              />
            </g>
          ))}
          <circle r="7" fill="#ffb63c" />
          <circle r="4" fill="#ffe682" />
        </g>
      ) : scene === "lake" ? (
        <g className="scene-star">
          <circle r="27" fill="#17264f55" stroke="#fff8ce88" strokeWidth="1" />
          <path
            d="M0-27 Q3-4 23 0Q3 3 0 27Q-4 3-23 0Q-3-3 0-27"
            fill={done ? "#ffea9e" : "#fffbe4"}
          />
        </g>
      ) : (
        <g className="scene-lantern">
          <rect
            x="-17"
            y="-10"
            width="34"
            height="33"
            rx="6"
            fill={done ? "#ffd16c" : "#f1dfc8"}
            stroke="#633643"
            strokeWidth="3"
          />
          <circle cy="-20" r="6" fill="none" stroke="#633643" strokeWidth="3" />
          <path d="M-22-8 0-21 22-8Z M-20 21H20V26H-20Z" fill="#633643" />
          <path
            d="M1-6Q16 18 0 18Q-14 14 1-6Z"
            fill={done ? "#fff8df" : "#ad775b"}
          />
        </g>
      )}
    </svg>
  );
}

export function Scenery({
  saved,
  cool,
  shared,
  dateLabel,
  owner,
  weather,
  open,
  markers,
  taskCount,
  paused,
}) {
  const [hour, clock] = useState(() => new Date().getHours());
  const [stop, setStop] = useState(pausedSetting);
  const reduced = useReduced();
  const ref = useRef(null);
  useEffect(() => {
    const interval = setInterval(() => clock(new Date().getHours()), 60000);
    return () => clearInterval(interval);
  }, []);
  const { scene, light } = sceneChoice(saved);
  const dark = night(light, hour);
  const greeting = shared
    ? "Our life together"
    : (hour < 12
        ? "Good morning"
        : hour < 18
          ? "Good afternoon"
          : "Good evening") +
      ", " +
      owner;
  const [group, setGroup] = useState(0);
  const groups = Math.ceil(markers.length / 3);
  const page = group < groups ? group : 0;
  const completed = markers.filter((m) => m.done).length;
  const still = stop || reduced;
  function ripple(x, y) {
    if (!still)
      ref.current?.dispatchEvent(
        new CustomEvent("splash", { detail: { x, y } }),
      );
  }
  return (
    <div
      className={
        "hero scenic" +
        (dark ? " evening" : "") +
        (still || paused ? " still" : "")
      }
      data-scene={scene}
      data-light={dark ? "night" : "day"}
      onClick={(event) => {
        if (event.target === ref.current) ripple(event.clientX, event.clientY);
      }}
    >
      <Art
        {...{ scene, dark, cool }}
        canvasRef={ref}
        paused={still || paused}
      />
      <div className="scene-copy">
        <small>{dateLabel}</small>
        <h1>{greeting}</h1>
        {(markers.length > 0 || taskCount !== null) && (
          <div className="scene-summary" aria-live="polite">
            {markers.length > 0 && (
              <span key={completed}>
                {shared ? (
                  <>
                    {completed} of {markers.length} weekly moments
                  </>
                ) : (
                  <button
                    className="edit-scene-habits"
                    aria-label={
                      completed +
                      " of " +
                      markers.length +
                      (markers.length === 1
                        ? " daily habit"
                        : " daily habits") +
                      ", edit scene habits"
                    }
                    title="Edit habits"
                    onClick={() => open("habits")}
                  >
                    {completed} of {markers.length}{" "}
                    {markers.length === 1 ? "daily habit" : "daily habits"}{" "}
                    <Pencil />
                  </button>
                )}
              </span>
            )}
            {taskCount !== null && (
              <span>
                {taskCount} {taskCount === 1 ? "task" : "tasks"} left
              </span>
            )}
          </div>
        )}
        {groups > 1 && (
          <button
            className="cycle-habits"
            aria-label={
              "Habits " + (page + 1) + " / " + groups + ", show next habits"
            }
            onClick={() => setGroup((page + 1) % groups)}
          >
            Habits {page + 1} / {groups} <ChevronRight />
          </button>
        )}
        <div className="scene-controls">
          <button className="primary" onClick={() => open("task")}>
            <Plus /> New task
          </button>
          <button
            className="scene-choose"
            title={scenes[scene]}
            onClick={() => open("scene")}
          >
            <Images />
            Scenes
          </button>
          {!reduced && (
            <button
              className="scene-pause"
              aria-label={stop ? "Play scene" : "Pause scene"}
              title={stop ? "Play scene" : "Pause scene"}
              onClick={() => {
                setStop(!stop);
                try {
                  localStorage.setItem(pauseKey, stop ? "no" : "yes");
                } catch {}
              }}
            >
              {stop ? <Play /> : <Pause />}
            </button>
          )}
        </div>
      </div>
      {markers.length > 0 && (
        <div
          className="scene-marks"
          role="group"
          aria-label={
            shared
              ? "Check off shared moments for this week"
              : "Check off habits for this date"
          }
        >
          {markers
            .slice(page * 3, page * 3 + 3)
            .map(({ label, tip, done, toggle }) => (
              <button
                key={label}
                title={tip}
                aria-label={label + " in scene"}
                aria-pressed={done}
                onClick={async (event) => {
                  const box = event.currentTarget.getBoundingClientRect();
                  if ((await toggle()) && !done)
                    ripple(
                      box.left + box.width / 2,
                      box.top + box.height * 0.38,
                    );
                }}
              >
                <Emblem scene={scene} done={done} />
                <span>
                  {done && <Check />}
                  <b>{label}</b>
                </span>
              </button>
            ))}
        </div>
      )}
      {weather}
    </div>
  );
}
