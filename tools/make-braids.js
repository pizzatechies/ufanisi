// Draws site/braids.js: a head seen from behind, cornrows gathered into one plait.
// Run: node tools/make-braids.js
const fs = require("node:fs");
const path = require("node:path");

const PLUM = "#3b0a2a", HIBISCUS = "#c4124f", WHITE = "#fff", SKIN = "#9a5430", SHADE = "#7d4025", SHINE = "#8a3f6b";
const HEAD = "M380 20C210 20 120 150 125 320C130 500 230 660 380 660C530 660 630 500 635 320C640 150 550 20 380 20Z";
const n = (v) => v.toFixed(1);

function bezier([p0, p1, p2, p3]) {
  const mix = (t, k) =>
    (1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * p1[k] + 3 * (1 - t) * t * t * p2[k] + t ** 3 * p3[k];
  return (t) => [mix(t, 0), mix(t, 1)];
}

// Points with direction, spaced by the plait's width at that position.
function walk(curve, width) {
  const out = [];
  let last = curve(0), travelled = 0, wanted = 0;
  for (let i = 1; i <= 2000; i++) {
    const t = i / 2000, p = curve(t);
    travelled += Math.hypot(p[0] - last[0], p[1] - last[1]);
    if (travelled >= wanted) {
      out.push({ p, w: width(t), a: Math.atan2(p[1] - last[1], p[0] - last[0]) });
      wanted += width(t) * 0.3;
    }
    last = p;
  }
  return out;
}

// Each strand is a leaf crossing from the outer edge to past the centre line.
function strand({ p, w, a }, side) {
  const at = (along, across) => {
    const x = along * w, y = across * w * side;
    return `${n(p[0] + x * Math.cos(a) - y * Math.sin(a))} ${n(p[1] + x * Math.sin(a) + y * Math.cos(a))}`;
  };
  return `M${at(-0.5, 0.3)}C${at(-0.34, 0.66)} ${at(0.16, 0.6)} ${at(0.5, -0.14)}C${at(0.16, -0.24)} ${at(-0.34, -0.12)} ${at(-0.5, 0.3)}Z`;
}
// --d is when each strand appears, so the hair plaits itself from the hairline down.
const plait = (curve, width, from, seconds) =>
  walk(curve, width)
    .map((s, i, all) => `<path class="strand" style="--d:${(from + (seconds * i) / all.length).toFixed(2)}s" d="${strand(s, i % 2 ? 1 : -1)}"/>`)
    .join("");
// Each moving part is its own <svg> layer, so browsers slide layers instead of redrawing the head.
const layer = (name, content, style = "") =>
  `<svg class="layer ${name}" ${style && `style="${style}" `}viewBox="0 0 760 1000" fill="${PLUM}">${content}</svg>`;
const earring = (x) =>
  layer("earring", `<circle cx="${x}" cy="502" r="22" fill="none" stroke="${WHITE}" stroke-width="7"/>`, `transform-origin:${n(x / 7.6)}% 47.8%`);

// Kanga-style halo behind the head: rings of petals and dots.
const ring = (count, inner, outer, width, colour, offset = 0) =>
  Array.from({ length: count }, (_, i) => {
    const mid = (inner + outer) / 2;
    return `<path fill="${colour}" transform="rotate(${n((360 / count) * (i + offset))} 380 340)" d="M380 ${340 - inner}Q${380 - width} ${340 - mid} 380 ${340 - outer}Q${380 + width} ${340 - mid} 380 ${340 - inner}Z"/>`;
  }).join("");
const dots = (count, radius, size, colour) =>
  Array.from({ length: count }, (_, i) => {
    const a = (2 * Math.PI * (i + 0.5)) / count;
    return `<circle fill="${colour}" cx="${n(380 + radius * Math.sin(a))}" cy="${n(340 - radius * Math.cos(a))}" r="${size}"/>`;
  }).join("");

const G = [380, 590], ROWS = 9;
const halo = layer("halo", `${ring(24, 325, 435, 34, "#ff9d0a")}${dots(24, 420, 9, HIBISCUS)}`);
const haloBack = layer("halo halo-back", `${ring(36, 455, 545, 26, "#ffa61a")}${dots(36, 570, 6, "#ff9d0a")}`);

const parts = [
  // shoulders, neck, ears, head
  `<path fill="${HIBISCUS}" d="M0 1000C10 850 110 800 270 770L490 770C650 800 750 850 760 1000Z"/>`,
  `<path fill="${SHADE}" d="M285 560V740C285 830 475 830 475 740V560Z"/>`,
  `<path fill="${SKIN}" d="M132 330C80 300 70 400 100 450C118 480 142 480 152 460ZM628 330C680 300 690 400 660 450C642 480 618 480 608 460Z"/>`,
  `<path fill="${SKIN}" d="${HEAD}"/>`,
  `<clipPath id="head"><path d="${HEAD}"/></clipPath>`,
  // short hair under the plaits, so it reads as the back of a head from the first frame
  `<path clip-path="url(#head)" fill="#5e2b22" d="M80 0H680V440C640 520 500 600 440 625H320C260 600 120 520 80 440Z"/>`,
  `<g stroke="${SHINE}" stroke-width="2.5"><g clip-path="url(#head)">`,
];
for (let i = 0; i < ROWS; i++) {
  const side = (i - (ROWS - 1) / 2) / ((ROWS - 1) / 2); // -1 at the left ear, 1 at the right
  const angle = side * 1.72;
  const h = [G[0] + 250 * Math.sin(angle), 285 - 255 * Math.cos(angle)];
  const row = bezier([h, [G[0] + side * 262, 250 + 60 * Math.abs(side)], [G[0] + side * 190, 470], [G[0] + side * 34, G[1]]]);
  parts.push(plait(row, (t) => 68 - 36 * t, 0.5 + 0.35 * Math.abs(side), 1.2));
}
parts.push("</g></g>");
const head = layer("head", parts.join(""));
parts.length = 0;
parts.push(`<g stroke="${SHINE}" stroke-width="2.5">`);
parts.push(plait(bezier([[380, 610], [380, 740], [425, 830], [395, 975]]), (t) => 124 - 40 * t, 1.8, 0.8));
parts.push("</g>");

const cuff = (x, y, w, h, colour, delay, turn = 0) =>
  `<rect class="cuff" style="--d:${delay}s" x="${n(x - w / 2)}" y="${n(y - h / 2)}" width="${w}" height="${h}" rx="${h / 2}" fill="${colour}" transform="rotate(${turn} ${n(x)} ${n(y)})"/>`;
parts.push(cuff(380, 604, 132, 30, HIBISCUS, 1.9), cuff(380, 634, 122, 24, WHITE, 2));
parts.push(cuff(402, 940, 98, 30, WHITE, 2.6, 12));

fs.writeFileSync(
  path.join(__dirname, "../site/braids.js"),
  `// Generated by tools/make-braids.js\nconst BRAIDS_SVG = '${haloBack}${halo}${head}${earring(112)}${earring(648)}${layer("sway", parts.join(""))}';\n`
);
