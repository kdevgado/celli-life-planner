import React from "react";
import { Heart, Sun, Flower2, Music, BookOpen, Moon } from "lucide-react";
import { usePaperScale } from "./usePaperScale";
import "./collage.css";

// Keep every entry, spreading a large import evenly across several spreads
// so adding an eleventh image never leaves a lonely last page.
export function boardPages({ photos: entries, board = {} }) {
  const gallery = board.layout === "squares";
  const arrangement = gallery ? 0 : board.arrangement || 0;
  // Gallery pages reserve a twelfth cell for the motto.
  const count = Math.ceil(entries.length / (gallery ? 11 : 10));
  let ordered = [...entries];
  if (arrangement && ordered.length > 1) {
    // Rotate the lead photo, then interleave the two ends of the gallery.
    // The same saved arrangement also drives A4 export, with no duplicate IDs.
    const offset = arrangement % ordered.length;
    const rotated = [...entries.slice(offset), ...entries.slice(0, offset)];
    ordered = rotated.map((_, i) =>
      i % 2 ? rotated[rotated.length - (i + 1) / 2] : rotated[i / 2],
    );
  }
  return Array.from({ length: count }, (_, i) =>
    ordered.slice(
      Math.round((i * ordered.length) / count),
      Math.round(((i + 1) * ordered.length) / count),
    ),
  );
}

// Percentage rectangles. The centre stays available for the paper title.
function clippings(n) {
  if (n === 1) return [[2, 4, 55, 92, -2]];
  if (n === 2)
    return [
      [0, 1, 53, 98, -2],
      [50, 0, 51, 101, 2],
    ];
  if (n === 3)
    return [
      [-1, 0, 48, 100, -2],
      [44, -1, 57, 52, 2],
      [45, 48, 56, 53, -3],
    ];
  const middle = n >= 6;
  const top = Math.ceil((n - (middle ? 2 : 0)) / 2);
  const bottom = n - top - (middle ? 2 : 0);
  function row(count, below) {
    const edges = {
      2: [0, below ? 56 : 44, 100],
      3: [0, below ? 29 : 36, below ? 68 : 65, 100],
      4: [0, below ? 27 : 24, below ? 48 : 52, below ? 77 : 73, 100],
    }[count];
    return edges.slice(0, -1).map((x, i) => {
      const h = (middle ? 39 : 55) + [0, 5, 1, -1][(i + Number(below)) % 4];
      return [
        x - 1,
        below ? 101 - h : -1,
        edges[i + 1] - x + 2,
        h,
        (below ? -1 : 1) * [-2.3, 3, -1.7, 2][i],
      ];
    });
  }
  return [
    ...row(top, false),
    ...row(bottom, true),
    ...(middle
      ? [
          [-1, 32, 30, 35, 3.5],
          [71, 31, 31, 36, -4],
        ]
      : []),
  ];
}

function CutWords() {
  return (
    <div className="cut-words" aria-hidden="true">
      {["Vision", "board"].map((word) => (
        <div key={word}>
          {[...word].map((letter, i) => (
            <i key={i}>{letter}</i>
          ))}
        </div>
      ))}
    </div>
  );
}

function Decorations() {
  return (
    <>
      <svg className="paper-daisy" viewBox="-54 -54 108 108" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={"rotate(" + i * 30 + ")"}>
            <path
              d="M-2 2Q-16 -47 -3 -49Q11 -54 10 -34Q9 -11 2 2"
              fill={i % 2 ? "#fffef2" : "#fff8da"}
              stroke="#fff"
              strokeWidth="2"
            />
            <path
              d="M0 -12Q1 -21 -1 -40M3 -12L5 -29"
              fill="none"
              stroke="#e4c5a2"
            />
          </g>
        ))}
        <circle r="15" fill="#cd8128" />
        <circle
          r="13"
          fill="#ffbf31"
          stroke="#f9e679"
          strokeWidth="3"
          strokeDasharray="2 3"
        />
        <circle
          r="8"
          fill="none"
          stroke="#ce7f25"
          strokeWidth="4"
          strokeDasharray="1 2"
        />
      </svg>
      <svg className="paper-star" viewBox="0 0 100 104" aria-hidden="true">
        <path
          d="M48 6L61 36L94 37L69 59L78 94L50 73L19 95L30 59L5 38L36 36Z"
          fill="#efba4c"
          stroke="white"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <path
          d="M48 16L51 51L12 41L38 39L48 16M50 51L87 40L65 57L72 84L50 51L26 84L33 59Z"
          fill="#d88f2b"
        />
      </svg>
      <svg className="ink-heart" viewBox="0 0 100 100" aria-hidden="true">
        <path
          d="M40 79C24 69 4 47 12 26Q23 1 46 40C62 -6 95 3 87 33C82 51 54 69 40 88C53 62 93 34 80 19Q69 10 49 41"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </>
  );
}

function CollagePage({
  entries,
  data,
  owner,
  storageSpace,
  db,
  Photo,
  edit,
  page = 0,
}) {
  const boxes = clippings(entries.length);
  const board = data.board || {};
  const motto =
    board.motto?.trim() ||
    data.plan.Identity?.trim() ||
    data.plan.Values?.trim() ||
    "Dream. Prepare. Achieve.";
  const Tile = edit ? "button" : "div";
  return (
    <div
      className="scrapbook"
      data-size={entries.length}
      role="group"
      aria-label={"Vision collage " + (page + 1)}
    >
      {entries.map((item, i) => {
        const [x, y, w, h, angle] = boxes[i];
        const hoverOnly =
          item.path && item.imported && board.captions !== "all";
        return (
          <Tile
            key={item.id}
            className={"vision-tile clipping" + (!item.path ? " wish" : "")}
            {...(edit && {
              onClick: () => edit("photos", item),
              "aria-label": item.title,
              title: item.title,
            })}
            data-caption={hoverOnly ? "hover" : "show"}
            data-edge={y < 5 && h < 80 ? "top" : "bottom"}
            style={{
              left: x + "%",
              top: y + "%",
              width: w + "%",
              height: h + "%",
              "--tilt": angle + "deg",
              "--delay": i * 45 + "ms",
            }}
          >
            <div className="clip-face" data-frame={item.frame}>
              {item.path && (
                <Photo
                  captioned
                  item={item}
                  space={storageSpace}
                  db={db}
                  key={item.path}
                />
              )}
              {(!hoverOnly || edit) && <span>{item.title}</span>}
            </div>
          </Tile>
        );
      })}
      <div className="collage-title">
        <div className="personal-stamp">{owner} · 2027</div>
        <CutWords />
        <div className="vision-quote" data-long={motto.length > 45}>
          <span>{motto}</span>
        </div>
        <Decorations />
      </div>
    </div>
  );
}

const icons = [Heart, Sun, Flower2, Music, BookOpen, Moon];

function GalleryPage({ entries, data, owner, storageSpace, db, Photo, edit }) {
  const Tile = edit ? "button" : "div";
  const motto =
    data.board?.motto ||
    data.plan.Identity ||
    data.plan.Values ||
    "My year, in pictures";
  const rows = Math.ceil((entries.length + 1) / 4);
  const columns = Math.ceil((entries.length + 1) / rows);
  return (
    <div
      className="squares gallery-page"
      style={{
        gridTemplateColumns: "repeat(" + columns + ",minmax(0,1fr))",
        gridTemplateRows: "repeat(" + rows + ",minmax(0,1fr))",
      }}
    >
      <div
        className="vision-quote"
        style={{ gridColumn: "span " + (columns * rows - entries.length) }}
      >
        <small>{owner} · 2027</small>
        <span data-long={motto.length > 70}>{motto}</span>
      </div>
      {entries.map((item, i) => {
        const Icon = icons[i % icons.length];
        return (
          <Tile
            key={item.id}
            className="vision-tile"
            data-frame={item.frame}
            {...(edit && {
              onClick: () => edit("photos", item),
              title: item.title,
            })}
          >
            {item.path ? (
              <Photo
                captioned
                item={item}
                space={storageSpace}
                db={db}
                key={item.path}
              />
            ) : (
              <Icon />
            )}
            <span data-long={item.title.length > 70}>{item.title}</span>
          </Tile>
        );
      })}
    </div>
  );
}

export function boardTitle(data, owner) {
  return data.board?.title?.trim() || owner + "’s vision board";
}

// The editor and both printing routes mount this very same sheet. Only
// editing controls and hover-only filenames are omitted from the PDF.
export function VisionSheet({
  entries,
  data,
  owner,
  page,
  total,
  number,
  ...props
}) {
  const title = boardTitle(data, owner);
  const gallery = data.board?.layout === "squares";
  const Artwork = gallery ? GalleryPage : CollagePage;
  return (
    <div className="sheet-slot">
      <section
        className={
          "sheet vision-sheet " +
          (gallery ? "individual-gallery" : "individual-collage")
        }
        data-page={number}
        aria-label={title + " · " + (page + 1) + " / " + total}
      >
        <h2 className="board-heading" data-long={title.length > 32}>
          {title}
        </h2>
        <div className="sheet-body">
          <Artwork {...{ entries, data, owner, page, ...props }} />
        </div>
        <div className="board-credit">
          <span>{owner} · 2027</span>
          <span>
            {page + 1} / {total}
          </span>
        </div>
      </section>
    </div>
  );
}

export function BoardEditor({ data, ...props }) {
  const root = usePaperScale();
  const pages = boardPages(data);
  return (
    <div className="board-viewport">
      <div
        ref={root}
        className={
          "mosaic " + (data.board?.layout === "squares" ? "squares" : "collage")
        }
      >
        {pages.map((entries, page) => (
          <VisionSheet
            key={page}
            {...{ data, entries, page, ...props }}
            total={pages.length}
            number={page + 1}
          />
        ))}
      </div>
    </div>
  );
}
