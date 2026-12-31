// Original illustrations. Paint the scenery once per size and move the fish,
// fireflies, petals and surface reflections on their own time scale.
const { PI, cos, sin } = Math;
const tau = 2 * PI;
function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function gradient(c, x, y, X, Y, ...colors) {
  const g = c.createLinearGradient(x, y, X, Y);
  colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
  return g;
}
function oval(c, x, y, w, h, color, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, tau);
  c.fill();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function line(c, points, color, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.stroke();
}
function shape(c, path, color) {
  c.fillStyle = color;
  c.fill(new Path2D(path));
}
function at(c, x, y, rotation, scale, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(scale, scale);
  draw();
  c.restore();
}
function star(c, x, y, s, col) {
  at(c, x, y, 0, s, () =>
    shape(
      c,
      "M0 -1 Q.05 -.1 .8 0 Q.05 .1 0 1 Q-.05 .1 -.8 0 Q-.05 -.1 0 -1",
      col,
    ),
  );
}

function pad(c, x, y, r, angle, dark, flower) {
  at(c, x, y, angle, r, () => {
    oval(c, 0.1, 0.19, 1.03, 0.92, "#07253244");
    const tint = gradient(
      c,
      -0.4,
      -1,
      0.44,
      0.88,
      ...(dark
        ? ["#569a91", "#164855", "#183947"]
        : ["#b3dba5", "#56a68c", "#247876"]),
    );
    const leaf = new Path2D(
      "M.08 0 L.98 -.21 C.91 -.64 .53 -.88 .08 -.88 Q-.65 -.92 -.95 -.33 C-1.3 .5 -.28 1.2 .55 .75 Q.86 .61 .99 .18 Z",
    );
    c.fillStyle = tint;
    c.fill(leaf);
    c.lineWidth = 0.022;
    c.strokeStyle = "#f4ffd846";
    c.stroke(leaf);
    for (let i = 1; i < 14; i++) {
      const a = (tau * i) / 14;
      line(
        c,
        [
          [0, 0],
          [cos(a) * 0.83, sin(a) * 0.75],
        ],
        "#e4ffcf32",
        0.012,
      );
    }
    oval(c, -0.5, -0.35, 0.065, 0.062, "#fbfff584");
    oval(c, 0.27, 0.6, 0.025, 0.025, "#faffffa8");
    if (flower) {
      glow(c, 0, 0, 1.3, "#ffe5b19f");
      for (let m = 0; m < 2; m++)
        for (let i = 0; i < 9; i++) {
          const a = (i * tau) / 9 + m * 0.43;
          const t = m ? 0.18 : 0.31;
          oval(
            c,
            cos(a) * t,
            sin(a) * t,
            t * 1.15,
            t * 0.46,
            m ? "#fff9e7" : i % 2 ? "#ffb2c6" : "#ffe2e2",
            a,
          );
        }
      oval(c, 0, 0, 0.135, 0.135, "#ffb448");
      oval(c, -0.029, -0.028, 0.07, 0.07, "#fff19c");
    }
  });
}
function pond(c, w, h, dark, cool, rnd) {
  const water = dark
    ? ["#183046", "#235673", "#312f5c", "#0d334b"]
    : cool
      ? ["#67bbba", "#ace2d8", "#66c1ca", "#24788c"]
      : ["#558998", "#a5d8cb", "#81c0bc", "#316c80"];
  c.fillStyle = gradient(c, 0, 0, w, h, ...water);
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 85; i++) {
    const x = rnd() * w,
      y = rnd() * h;
    glow(
      c,
      x,
      y,
      (0.08 + 0.5 * rnd()) * h,
      i % 3 === 0
        ? "#07173330"
        : dark
          ? "#868ed62b"
          : i % 3 === 1
            ? "#ffecd357"
            : "#dbeff838",
    );
  }
  // Broken sunbeams and reflected light.
  for (let i = 0; i < 9; i++) {
    const x = (0.36 + rnd() * 0.7) * w;
    const g = gradient(c, x, 0, x - h * 0.52, h, "#ffeec51e", "#ffffff00");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + h * rnd() * 0.31, 0);
    c.lineTo(x - h * 0.53, h);
    c.lineTo(x - h * 0.78, h);
    c.fill();
  }
  for (let i = 0; i < (w * h) / 940; i++) {
    const x = rnd() * w,
      y = rnd() * h;
    oval(
      c,
      x,
      y,
      rnd() * 7 + 0.4,
      0.3 + rnd() * 0.7,
      i % 6 ? "#e3fff33a" : "#fffaca98",
      -0.1,
    );
  }
  glow(c, 0.63 * w, 0.18 * h, 0.5 * h, dark ? "#d6925950" : "#ffdea079");
}
function pondEdge(c, w, h, dark, k, rnd) {
  const mobile = w < h * 1.5;
  for (const [x, y, size, flower] of [
    [0.04, 0.87, 30],
    [0.27, 0.95, 34, 1],
    [0.36, 0.07, 18],
    [0.43, 0.82, 23],
    [0.48, 0.12, 31, 1],
    [0.51, -0.01, 19],
    [0.78, 0.045, 24],
    [0.84, 0.92, 29, 1],
    [0.9, 0.8, 21],
    [0.94, 0.9, 38],
    [0.991, 0.72, 26, 1],
    [0.74, 0.98, 18],
    [0.38, 0.34, 14],
  ]) {
    pad(c, x * w, y * h, size * k, rnd() * tau, dark, flower);
  }
  for (const [x, y, d] of [
    [0.995, 0.975, 1],
    [0.99, 0.015, -1],
    [0.385, -0.04, -1],
    ...(mobile ? [[0.01, 0.91, 1]] : []),
  ]) {
    for (let i = 0; i < 29; i++) {
      const a = rnd() * PI;
      const r = rnd() * 75 * k;
      const X = x * w + cos(a) * r,
        Y = y * h - d * sin(a) * r * 0.72;
      oval(
        c,
        X,
        Y,
        (10 + rnd() * 14) * k,
        (3 + rnd() * 6) * k,
        dark
          ? ["#193a4e", "#355868", "#46666a"][i % 3]
          : ["#387465", "#649b78", "#609b87"][i % 3],
        -d * a,
      );
    }
    for (let i = 0; i < 6; i++) {
      const X = x * w + (rnd() - 0.58) * 90 * k,
        Y = y * h - d * rnd() * 32 * k;
      for (let j = 0; j < 5; j++) {
        const a = (j * tau) / 5;
        oval(
          c,
          X + cos(a) * 5 * k,
          Y + sin(a) * 5 * k,
          6 * k,
          4 * k,
          i % 2 ? "#eeadbd" : "#ffc9cc",
          a,
        );
      }
      oval(c, X, Y, 2 * k, 2 * k, "#fff0b4");
    }
  }
}
// The tail bends further than the head. Map both outlines, markings and
// fins onto the same moving spine so they stay attached as the fish turn.
function koi(c, x, y, angle, size, t, pattern) {
  at(c, x, y, angle, size, () => {
    const spine = (u) => sin(t - u * 4.7) * u * u * 10;
    const tail = spine(1.21);
    const pale = pattern !== 1;
    const skin = gradient(
      c,
      0,
      -9,
      0,
      9,
      ...(pale
        ? ["#c7cfd8", "#fffdf1", "#fffbef", "#acaea4"]
        : ["#db531e", "#ffb045", "#ff963b", "#d33d19"]),
    );
    const fin = pale ? "#fff9ebcb" : "#ffbb62d9";

    for (const s of [1, -1]) {
      const flick = sin(t * 0.6) * 2;
      oval(c, 3, s * (9 + flick * 0.48), 8, 3.8, fin, -s * 0.73);
      oval(c, -11, spine(0.6) + s * 5, 5.8, 2.3, fin, -s * 0.56);
    }
    c.fillStyle = fin;
    c.beginPath();
    c.moveTo(-24, spine(1));
    c.quadraticCurveTo(-31, tail - 6, -42, tail - 7);
    c.quadraticCurveTo(-40, tail - 2, -36, tail);
    c.quadraticCurveTo(-40, tail + 3, -42, tail + 7);
    c.quadraticCurveTo(-31, tail + 6, -24, spine(1));
    c.fill();
    const width = [
      0.45, 4.8, 6.5, 7.7, 8.2, 8.25, 7.85, 7, 5.9, 4.5, 3.1, 2.35, 1.9, 1.5,
    ];
    c.beginPath();
    for (let i = 0; i < width.length; i++)
      c.lineTo(24 - i * 4, spine(i / 13) - width[i]);
    for (let i = width.length - 1; i >= 0; i--)
      c.lineTo(24 - i * 4, spine(i / 13) + width[i]);
    c.closePath();
    c.fillStyle = skin;
    c.fill();
    c.save();
    c.clip();
    const spots = pattern === 2 ? "#374354" : "#f45b29";
    if (pale) {
      oval(c, 14, 0, 5.3, 5, spots);
      oval(c, 10, -3, 4, 2.9, spots, 0.3);
      oval(c, 1, spine(0.45) + 3, 6.5, 5.1, spots, -0.4);
      oval(c, -6, spine(0.57) - 4, 5, 4.2, spots, 0.52);
      oval(c, -17, spine(0.79), 3.5, 4.5, pattern === 2 ? "#ef6b2e" : spots);
      if (pattern === 3) oval(c, 5, -5, 4, 3.8, "#323047");
    }
    line(
      c,
      [
        [11, -1],
        [0, spine(0.46)],
        [-15, spine(0.75)],
      ],
      "#ffffff8c",
      0.8,
    );
    c.restore();
    for (const s of [1, -1]) oval(c, 18.6, s * 4.6, 1.3, 1.2, "#282a35");
  });
}

function pine(c, x, y, s, col, snow) {
  at(c, x, y, 0, s, () => {
    c.fillStyle = col;
    c.fillRect(-1.2, -17, 2.4, 17);
    for (let j = 0; j < 4; j++) {
      const top = j * 8 - 45,
        span = 6 + j * 2.3;
      c.beginPath();
      c.moveTo(0, top);
      c.lineTo(span, top + 16);
      c.lineTo(0, top + 14);
      c.lineTo(-span, top + 16);
      c.fill();
      if (snow)
        line(
          c,
          [
            [-span, top + 16],
            [0, top],
            [span * 0.53, top + 8],
          ],
          "#ebf7ffee",
          1.6,
        );
    }
  });
}
function cottage(c, x, y, k, snow, dark) {
  at(c, x, y, 0, k, () => {
    const paint = dark ? "#382c54" : "#ad544d";
    c.fillStyle = paint;
    c.fillRect(-24, -19, 48, 19);
    c.fillRect(8, -37, 6, 18);
    shape(c, "M-19 0V-21L-7 -35L6 -21V0Z", dark ? "#684459" : "#edba8e");
    shape(
      c,
      "M-23 -18 L-7 -38 H15 L29 -18 H5 L-7 -31 L-18 -18Z",
      dark ? "#212540" : "#66475a",
    );
    if (snow)
      line(
        c,
        [
          [-23, -18],
          [-7, -38],
          [15, -38],
          [29, -18],
        ],
        "#fff7ec",
        3.5,
      );
    c.fillStyle = "#34253f";
    c.fillRect(-10, -13, 7, 13);
    for (const X of [-6.5, 10, 19]) {
      const Y = X < 0 ? -23 : -11;
      glow(c, X, Y, dark ? 20 : 8, "#ffb74f9a");
      c.fillStyle = "#ffecad";
      c.fillRect(X - 2.5, Y - 3, 5, 6);
      line(
        c,
        [
          [X, Y - 3],
          [X, Y + 3],
        ],
        "#8b5346",
        0.65,
      );
    }
  });
}
function landscape(c, w, h, dark, style, k, rnd) {
  const snow = style === "snow",
    lake = style === "lake";
  const sky = dark
    ? snow
      ? ["#122947", "#207885", "#ffb5aa"]
      : ["#1c2144", "#645983", "#ffb890"]
    : snow
      ? ["#8cc2dd", "#deefff", "#ffe5e5"]
      : lake
        ? ["#69adc6", "#ffe5cf", "#fffbc1"]
        : ["#ecacd0", "#ffd7bc", "#fff7dc"];
  c.fillStyle = gradient(c, 0, 0, 0, h * 0.72, ...sky);
  c.fillRect(0, 0, w, h);
  const sunX = 0.64 * w,
    sunY = 0.27 * h;
  glow(c, sunX, sunY, 100 * k, dark ? "#ffeecd6a" : "#fff4c8ec");
  oval(c, sunX, sunY, (dark ? 20 : 27) * k, (dark ? 20 : 27) * k, "#fff6d5");
  if (dark) {
    for (let i = 0; i < 180; i++)
      oval(c, rnd() * w, rnd() * h * 0.52, rnd() + 0.2, 0.72, "#fffbea9b");
    const constellation = [
      [0.39, 0.24],
      [0.43, 0.16],
      [0.49, 0.21],
      [0.54, 0.08],
      [0.57, 0.18],
    ].map(([x, y]) => [w * x, h * y]);
    line(c, constellation, "#fffbe174", 1);
    for (const [x, y] of constellation) {
      glow(c, x, y, 13, "#ffecb779");
      star(c, x, y, 4, "#fffce7");
    }
  } else {
    for (let i = 0; i < 20; i++) {
      const X = rnd() * w,
        Y = rnd() * h * 0.4;
      for (let j = 0; j < 5; j++)
        oval(
          c,
          X + j * 22 * k,
          Y + rnd() * 6 * k,
          (17 + rnd() * 35) * k,
          (4 + rnd() * 9) * k,
          "#fff5e934",
        );
    }
    for (let i = 0; i < 4; i++) {
      const x = w * 0.46 + i * 18 * k,
        y = h * 0.25 - 8 * k * sin(i);
      line(
        c,
        [
          [x - 6 * k, y - 3 * k],
          [x, y],
          [x + 5 * k, y - 5 * k],
        ],
        "#735b6cc9",
        1.45 * k,
      );
    }
  }
  const terrain = dark
    ? ["#69557b", "#484365", "#293551", "#1c263e", "#142337"]
    : snow
      ? ["#afbbd6", "#83abc4", "#5a8998", "#cee7f9", "#f1f9fc"]
      : lake
        ? ["#cdc2ce", "#a6acbd", "#637f8d", "#3d7374", "#235156"]
        : ["#e7a5a8", "#c08390", "#938c86", "#627d68", "#385b51"];
  for (let layer = 0; layer < 5; layer++) {
    const y = (x) =>
      h *
      (0.46 +
        layer * 0.135 +
        0.08 * sin((x / w) * 10 + layer * 1.6) +
        0.03 * cos((x / w) * 22 - layer * 3) -
        0.085 * Math.abs(x / w - 0.6));
    if (lake && layer === 3) {
      const waterY = h * 0.585;
      c.fillStyle = gradient(
        c,
        0,
        waterY,
        0,
        h,
        ...(dark
          ? ["#a97b9b", "#46517b", "#263e56"]
          : ["#ffe4ca", "#7fb9c4", "#43758c"]),
      );
      c.fillRect(0, waterY, w, h - waterY);
      for (let j = 0; j < 230; j++) {
        const distance = rnd();
        oval(
          c,
          sunX + (rnd() - 0.5) * (65 + distance * 160) * k,
          waterY + distance * 0.34 * h,
          (rnd() * 10 + 2) * k,
          0.65,
          "#ffe4b64a",
        );
      }
    }
    c.fillStyle = terrain[layer];
    c.beginPath();
    c.moveTo(0, h);
    for (let X = 0; X <= w + 4; X += 3) c.lineTo(X, y(X));
    c.lineTo(w, h);
    c.fill();
    if (layer === 2 || layer === 4)
      for (let i = 0; i < 100; i++) {
        const x = rnd() * w;
        if (layer === 4 && x / w > 0.24 && x / w < 0.93) continue;
        pine(
          c,
          x,
          y(x) + 6 * k,
          (0.22 + rnd() * (layer === 2 ? 0.6 : 2.3)) * k,
          terrain[layer],
          snow,
        );
      }
    if ((layer === 2 && !lake) || (layer === 3 && lake)) {
      for (const [x, size] of snow
        ? [
            [0.33, 0.8],
            [0.42, 1.1],
            [0.59, 0.8],
            [0.71, 1.25],
            [0.82, 0.9],
            [0.93, 0.8],
          ]
        : [[0.75, 1.2]]) {
        const level = y(x * w) + 2 * k;
        cottage(c, x * w, level, k * size, snow, dark);
        pine(
          c,
          x * w - 39 * k,
          level,
          1.7 * k,
          dark ? "#182e40" : "#366463",
          snow,
        );
      }
    }
    if (snow && layer === 3) {
      pine(c, 0.5 * w, y(0.5 * w), 2.4 * k, "#235066", true);
      for (let i = 0; i < 24; i++) {
        const x = 0.5 * w + sin(i * 1.3) * (5 + i * 0.85) * k,
          Y = y(0.5 * w) - (90 - i * 3.4) * k;
        glow(c, x, Y, 7 * k, "#ffe28fcf");
        oval(c, x, Y, 1.8, 1.8, "#ffd79a");
      }
      star(c, 0.5 * w, y(0.5 * w) - 108 * k, 12 * k, "#fff49f");
    }
    if (!snow && !lake && layer >= 3) {
      for (let j = 0; j < w * 0.42; j++) {
        const x = rnd() * w,
          Y = y(x) + rnd() * h * 0.13,
          s = (0.6 + rnd()) * k;
        const col = ["#fee3d2", "#ffadb4", "#fbd183", "#d28ba4", "#fff8ea"][
          j % 5
        ];
        line(
          c,
          [
            [x, Y],
            [x + 2, Y + 16 * s],
          ],
          "#a3b97588",
          1,
        );
        for (let n = 0; n < 5; n++)
          oval(
            c,
            x + s * cos((n * tau) / 5) * 2.1,
            Y + s * sin((n * tau) / 5) * 1.8,
            s * 1.7,
            s * 1.5,
            col,
          );
        oval(c, x, Y, s, s, "#ecb45b");
      }
    }
  }
  if (style === "meadow") {
    // Flowering branches over the right bank.
    const x = 0.93 * w;
    line(
      c,
      [
        [w, h * 0.92],
        [x, h * 0.42],
        [x - 40 * k, h * 0.13],
      ],
      "#66404b",
      12 * k,
    );
    for (let i = 0; i < 18; i++) {
      const X = x + (rnd() - 0.68) * 220 * k,
        Y = h * 0.38 - rnd() * 96 * k;
      line(
        c,
        [
          [x + 7, h * 0.48],
          [X, Y],
        ],
        "#684652",
        4 * k,
      );
      for (let j = 0; j < 28; j++) {
        const r = k * (rnd() * 9 + 4);
        oval(
          c,
          X + (rnd() - 0.5) * 70 * k,
          Y + (rnd() - 0.5) * 42 * k,
          r,
          r * 0.88,
          (dark
            ? ["#bd79a3", "#a55181", "#e393ae"]
            : ["#f0a2ad", "#ffbfca", "#ffe0dc"])[j % 3],
        );
      }
    }
  }
}
function grain(c, w, h, rnd) {
  // Speckle the still paint layer only.
  for (let i = 0; i < w * h * 0.065; i++) {
    c.fillStyle = i % 2 ? "#fffdeb17" : "#1d324615";
    c.fillRect(rnd() * w, rnd() * h, 1, 1);
  }
}

export function illustration(canvas, style, dark, cool) {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return null;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const k = Math.min(h / 280, w / 625, 1.32);
  const c = canvas.getContext("2d");
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  c.scale(ratio, ratio);
  const rnd = seeded(27);
  const pondView = style === "pond";
  function makeLayer() {
    const buffer = document.createElement("canvas");
    buffer.width = canvas.width;
    buffer.height = canvas.height;
    const paint = buffer.getContext("2d");
    paint.scale(ratio, ratio);
    return paint;
  }
  const bg = makeLayer();
  const leaves = pondView ? makeLayer() : null;
  if (pondView) {
    pond(bg, w, h, dark, cool, rnd);
    pondEdge(leaves, w, h, dark, k, rnd);
  } else landscape(bg, w, h, dark, style, k, rnd);
  grain(bg, w, h, rnd);
  const floats = Array.from({ length: style === "snow" ? 110 : 38 }, () => [
    rnd() * w,
    rnd() * h,
    rnd() + 0.1,
  ]);
  const fish = [
    [0.61, 0.4, 0.14, 0.16, 4.4, 1.38],
    [0.55, 0.52, 0.16, 0.14, 0.8, 1.08],
    [0.83, 0.69, 0.09, 0.13, 2.9, 0.87],
    [0.45, 0.29, 0.1, 0.2, 5.1, 0.93],
    [0.73, 0.13, 0.075, 0.19, 0.1, 0.78],
    [0.31, 0.78, 0.12, 0.14, 0.14, 1.12],
    [0.92, 0.45, 0.13, 0.22, 5, 0.81],
  ];
  let waves = [];
  function touch(x, y, time) {
    waves = waves.slice(-4);
    waves.push({ x, y, time });
  }
  function draw(t) {
    c.drawImage(bg.canvas, 0, 0, w, h);
    waves = waves.filter((r) => t - r.time < 1.7);
    if (pondView) {
      for (const [i, [cx, cy, rx, ry, start, scale]] of fish.entries()) {
        const a = start + t * (0.21 + i * 0.009) * (i % 2 ? 1 : -1);
        const x = w * (cx + rx * cos(a)),
          y = h * (cy + ry * sin(a));
        const direction =
          Math.atan2(h * ry * cos(a), -w * rx * sin(a)) + (i % 2 ? 0 : PI);
        oval(
          c,
          x + 3 * k,
          y + 6 * k,
          28 * k * scale,
          8 * k * scale,
          "#002c4227",
          direction,
        );
        koi(c, x, y, direction, k * scale, t * 4.2 + start, i % 4);
      }
      for (let i = 0; i < 3; i++) {
        const x = [0.4, 0.68, 0.89][i] * w + cos(i * 5 + t * 0.35) * 10 * k,
          y = [0.57, 0.29, 0.65][i] * h + sin(t * 0.65 + i) * 6 * k;
        glow(
          c,
          x,
          y,
          (64 + sin(t * 1.7 + i) * 7) * k,
          dark ? "#ffb05ad9" : "#ffdf9190",
        );
        at(c, x, y, 0.35 * sin(t * 0.35 + i), k, () => {
          c.fillStyle = "#965a34";
          c.fillRect(-6, -6, 12, 12);
          c.fillStyle = "#ffde8a";
          c.fillRect(-5, -5, 10, 10);
          glow(c, 0, 0, 14, "#fff295f6");
          oval(c, 0, 0, 2.4, 3.3, "#fffff7");
        });
      }
      for (let i = 0; i < 9; i++) {
        const phase = (t * 0.23 + i * 0.39) % 1;
        const x = (0.18 + ((0.311 * i) % 1) * 0.86) * w,
          y = (0.12 + ((0.217 * i) % 1) * 0.8) * h;
        c.strokeStyle = "rgba(255,252,218," + 0.35 * sin(phase * PI) + ")";
        c.lineWidth = 0.85;
        c.beginPath();
        c.ellipse(x, y, phase * 52 * k, phase * 39 * k, 0, t + i, t + i + 4.2);
        c.stroke();
      }
      c.drawImage(leaves.canvas, 0, 0, w, h);
    }
    for (const [i, [x, y, s]] of floats.entries()) {
      const v = sin(t * 1.85 + i);
      c.globalAlpha = 0.58 + v * 0.32;
      if (style === "snow")
        oval(c, x + 12 * v, (y + t * s * 21) % h, s * 2, s * 2, "#fffdf0");
      else if (style === "meadow" || (pondView && i % 3 === 0))
        oval(
          c,
          (x + t * s * 10) % w,
          (y +
            sin(t * 0.8 + i) * 6 +
            (style === "meadow" ? t * s * 14 : 0) +
            h) %
            h,
          4.5 * s,
          2.7 * s,
          "#ffd8e4",
          t * 0.65 + i,
        );
      else if (style === "lake" && y > h * 0.6)
        oval(c, x + v * 10, y, s * 10, 0.9, "#fff2d6");
      else star(c, x + 4 * v, y, (3 + v * 1.2) * s, "#fffcd4");
    }
    c.globalAlpha = 1;
    for (const { x, y, time } of waves) {
      const u = (t - time) / 1.7;
      c.globalAlpha = (1 - u) ** 2;
      if (pondView || style === "lake") {
        c.strokeStyle = "#fffdf2";
        c.lineWidth = 1.4;
        for (const r of [u * 95 + 2, u * 72 + 1]) {
          c.beginPath();
          c.ellipse(x, y, r, r * 0.78, 0, 0, tau);
          c.stroke();
        }
      }
      for (let j = 0; j < 9; j++) {
        const radius = (18 + 100 * u) * (j % 2 ? 0.6 : 1);
        star(
          c,
          x + cos((j * tau) / 9) * radius,
          y + sin((j * tau) / 9) * radius - 30 * u,
          5 * (1 - u),
          "#ffedac",
        );
      }
    }
    c.globalAlpha = 1;
  }
  return { draw, touch };
}
