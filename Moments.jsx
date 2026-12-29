import { eliana, elias } from "./people";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Heart,
  CalendarPlus,
  Shuffle,
  Images,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { rituals } from "./workbook";
import "./moments.css";

function Dawn() {
  return (
    <svg
      className="dawn"
      aria-hidden="true"
      viewBox="0 0 1200 440"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="morn" x2="0" y2="1">
          <stop stopColor="#fffbf5" stopOpacity="0" />
          <stop offset=".53" stopColor="#f6d6cc" />
          <stop offset=".81" stopColor="#ffddaa" />
          <stop offset="1" stopColor="#fff1c7" />
        </linearGradient>
        <radialGradient id="sunlight">
          <stop stopColor="#fffbda" />
          <stop offset="1" stopColor="#ffe7a4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lake" x2="0" y2="1">
          <stop stopColor="#ffebc5" />
          <stop offset="1" stopColor="#eba899" />
        </linearGradient>
        <path
          id="bough"
          d="M0 0Q7-90 80-157M10-60Q-21-94-11-127Q17-110 10-60M19-77Q55-116 85-105Q57-73 19-77M46-118Q30-153 46-185Q62-159 46-118M69-147Q91-184 119-183Q113-154 69-147"
        />
        <path id="bird" d="M0 0q10-1 15 7 4-10 18-12" />
      </defs>
      <rect width="1200" height="440" fill="url(#morn)" />
      <g className="sunrise">
        <circle cx="600" cy="294" r="160" fill="url(#sunlight)" />
        <circle cx="600" cy="294" r="62" fill="#fff9d9" />
        <circle
          cx="600"
          cy="294"
          r="74"
          stroke="#fff7da"
          strokeWidth=".75"
          fill="none"
        />
      </g>
      <g
        className="birds"
        fill="none"
        stroke="#945a5a"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <use href="#bird" x="678" y="211" />
        <use href="#bird" transform="translate(717 189) scale(.7)" />
        <use href="#bird" transform="translate(732 222) scale(.6)" />
      </g>
      <path
        fill="#e8b7ab"
        d="M0 92Q139 137 187 169T366 209T527 268T642 288T770 245T946 167T1200 136V440H0Z"
      />
      <path
        fill="#ce8990"
        d="M0 142Q90 158 201 223T424 274T610 311Q784 283 899 229T1200 186V440H0Z"
      />
      <path fill="url(#lake)" d="M0 309H1200V440H0Z" />
      <path
        className="shimmer"
        fill="#fff5cc"
        d="M518 310H684L559 317L661 320L564 324L646 327L548 331L636 336L585 339L637 342L560 347L641 351L571 354L624 360L565 365L606 366L654 371L545 375L616 380L537 386L672 389L531 398L662 409L522 412L700 417L520 422L558 415L487 412L610 408L510 401L568 393L503 391L571 381L512 379L549 367L504 362L566 358L522 352L560 342L510 339L552 333L503 325L569 319Z"
      />
      <g className="banks">
        <path
          fill="#ae6e7c"
          d="M0 203Q170 202 318 280T481 323L0 330ZM1200 202Q1053 231 940 272T709 324L1200 334Z"
        />
        <path
          fill="#8b9180"
          d="M0 255Q129 313 277 318T489 352L0 369ZM1200 264Q1104 281 968 319T674 354L1200 380"
        />
        <path
          fill="#5d736b"
          d="M0 288Q156 347 342 357T518 386Q302 394 0 447ZM1200 290Q1033 374 948 360T726 398Q950 415 1200 444"
        />
        <path
          fill="#40554e"
          d="M0 324Q172 390 303 387T489 440H0M1200 351Q1028 369 974 394T770 440H1200"
        />
      </g>
      <g fill="#40554e" stroke="#40554e" strokeWidth="2">
        <use href="#bough" transform="translate(103 435) rotate(-23)" />
        <use href="#bough" transform="translate(171 440) scale(.7)" />
        <use
          href="#bough"
          transform="translate(1169 383) scale(-1 1) rotate(-15)"
        />
        <use
          href="#bough"
          transform="translate(1125 403) scale(-.87 .87) rotate(20)"
        />
      </g>
    </svg>
  );
}
export function Welcome({ dismiss }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    const id = setTimeout(dismiss, 3500);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    motion.addEventListener("change", dismiss);
    return () => {
      clearTimeout(id);
      motion.removeEventListener("change", dismiss);
      node.close();
    };
  }, [dismiss]);
  return (
    <dialog
      className="welcome"
      ref={ref}
      aria-labelledby="greeting"
      onCancel={dismiss}
      onClick={dismiss}
    >
      <Dawn />
      <div className="invitation">
        <svg
          className="crest"
          viewBox="0 0 220 78"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path
            pathLength="1"
            d="M1 59C45 35 61 84 108 55C167 18 118 1 110 35C102 1 53 18 112 55C159 84 175 35 219 59"
          />
          <g fill="currentColor" stroke="none">
            <path d="M109 1Q109 10 117 10Q109 10 109 19Q109 10 101 10Q109 10 109 1M55 57Q38 58 35 39Q51 40 55 57M69 61Q48 58 39 72Q56 74 69 61M165 57Q182 58 185 39Q169 40 165 57M151 61Q172 58 181 72Q164 74 151 61" />
          </g>
        </svg>
        <div className="salute">Welcome home</div>
        <div id="greeting">
          {eliana.firstName} <em>&amp;</em> {elias.firstName}
        </div>
        <div className="imprint">
          Our life <span>✦</span> 2027
        </div>
      </div>
      <button className="enter">
        Skip intro <ArrowRight />
      </button>
    </dialog>
  );
}

export function Connection({ values = {}, onToggle, weekLabel }) {
  const count = rituals.filter((name) => values[name]).length;
  return (
    <div className="connection">
      <small>
        {weekLabel} · {count} of 3
      </small>
      {rituals.map((name) => (
        <button
          className="ritual"
          key={name}
          aria-pressed={!!values[name]}
          onClick={() => onToggle({ ...values, [name]: !values[name] })}
        >
          <Heart aria-hidden="true" />
          {name}
          {values[name] && <Check />}
        </button>
      ))}
      {count === 3 && (
        <div role="status" className="blossom">
          A week of little moments together ♡
        </div>
      )}
    </div>
  );
}

const ideas = [
  ["Sunset walk", "Take a walk and trade one favourite memory from this week."],
  [
    "A café at home",
    "Make each other a favourite drink and leave your phones in the next room.",
  ],
  [
    "Postcards to December",
    "Write one hope for the end of 2027 and choose a day to read it together.",
  ],
  [
    "The five-photo date",
    "Pick a colour, walk around the neighbourhood and photograph five things in that shade.",
  ],
  [
    "A quiet picnic",
    "Pack a snack, find a shady spot and share something you’re grateful for.",
  ],
  [
    "Our kitchen table",
    "Cook a dish from one of your childhoods and tell the story behind it.",
  ],
  [
    "Gratitude walk",
    "Take turns naming something you’ve noticed and appreciated in each other.",
  ],
  [
    "Bookshop afternoon",
    "Find a book you think the other would love. Read the first page together.",
  ],
  [
    "Evening prayer",
    "Light a candle and pray together for someone you both care about.",
  ],
];
export function DateIdeas({ plan }) {
  const [index, set] = useState(0);
  const [title, detail] = ideas[index];
  return (
    <div className="date-deck">
      <div key={index} className="idea" aria-live="polite">
        <small>DATE IDEA · {String(index + 1).padStart(2, "0")}</small>
        <strong>{title}</strong>
        {detail}
      </div>
      <div className="idea-buttons">
        <button onClick={() => set((index + 1) % ideas.length)}>
          <Shuffle />
          Another
        </button>
        <button className="primary" onClick={() => plan(title)}>
          <CalendarPlus />
          Plan date
        </button>
      </div>
    </div>
  );
}

export function Water({ value, target }) {
  return (
    <div
      className="pool"
      role="img"
      aria-label={value + " of " + target + " glasses"}
    >
      <div
        className="water-level"
        hidden={!value}
        style={{ height: Math.min(100, (100 * value) / target) + "%" }}
      >
        <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 10Q25-4 50 10T100 10T150 10T200 10V20H0Z" />
          <path d="M0 10Q25 24 50 10T100 10T150 10T200 10V20H0Z" />
        </svg>
        {!!value && <i key={value} />}
      </div>
      <b>
        {value} / {target} glasses
      </b>
    </div>
  );
}
const areas = [
  ["Faith", "#ce8491"],
  ["Health", "#7a9e85"],
  ["Relationships", "#b58bb3"],
  ["Work", "#8cb2c4"],
  ["Rest", "#d8a460"],
  ["Finances", "#ba7b67"],
];
export function Balance({ values = {}, change }) {
  const petal = "M0 0 C-24-26 -45-79 0-104 C45-79 24-26 0 0Z";
  return (
    <div className="balance">
      <svg aria-hidden="true" viewBox="-126 -126 252 252">
        <circle
          r="119"
          fill="none"
          stroke="#dab992"
          strokeDasharray="1 5"
          strokeWidth="1.5"
        />
        {areas.map(([name, color], i) => (
          <g key={name} transform={"rotate(" + 60 * i + ")"} fill={color}>
            <path d={petal} opacity=".13" />
            <path
              d={petal}
              className="petal"
              style={{
                transform:
                  "scale(" +
                  (values[name] ? 0.3 + 0.14 * values[name] : 0) +
                  ")",
              }}
            />
            <path d="M0 -20V-89" stroke="white" opacity=".55" />
          </g>
        ))}
        <circle r="20" fill="#fff6e9" stroke="#d7a761" strokeWidth="1" />
        <path fill="#b07b3a" d="M0-12Q1-1 11 0Q1 1 0 12Q-1 1-11 0Q-1-1 0-12" />
      </svg>
      <div>
        <b>How much attention did each area get?</b>
        <small>Choose 1 for a little or 5 for a lot. Tap again to clear.</small>
        {areas.map(([name, color]) => (
          <div className="scale" key={name} style={{ "--petal": color }}>
            <span>{name}</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                aria-label={name + " " + n + " of 5"}
                aria-pressed={values[name] === n}
                onClick={() =>
                  change({ ...values, [name]: values[name] === n ? 0 : n })
                }
              >
                {n}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Highlights({ items, photo, album }) {
  const [number, set] = useState(0);
  const entry = items[number % items.length];
  if (!entry)
    return (
      <button className="empty" onClick={album}>
        <Images />
        View memory wall
      </button>
    );
  return (
    <div className="highlights">
      <button className="print-photo" key={entry.id} onClick={album}>
        {entry.path ? photo(entry) : <Heart />}
        <span>{entry.title}</span>
      </button>
      <div className="flip">
        {items.length > 1 && (
          <button
            aria-label="Previous memory"
            onClick={() => set((number + items.length - 1) % items.length)}
          >
            <ChevronLeft />
          </button>
        )}
        <button onClick={album}>View memory wall</button>
        {items.length > 1 && (
          <button
            aria-label="Next memory"
            onClick={() => set((number + 1) % items.length)}
          >
            <ChevronRight />
          </button>
        )}
      </div>
    </div>
  );
}
