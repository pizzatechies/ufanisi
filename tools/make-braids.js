// Draws site/braids.svg: a head seen from behind, cornrows gathered into one plait.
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
const plait = (curve, width) =>
  walk(curve, width).map((s, i) => `<path d="${strand(s, i % 2 ? 1 : -1)}"/>`).join("");

const G = [380, 590], ROWS = 9;
const parts = [
  // shoulders, neck, ears, head
  `<path fill="${HIBISCUS}" d="M0 1000C10 850 110 800 270 770L490 770C650 800 750 850 760 1000Z"/>`,
  `<path fill="${SHADE}" d="M285 560V740C285 830 475 830 475 740V560Z"/>`,
  `<path fill="${SKIN}" d="M132 330C80 300 70 400 100 450C118 480 142 480 152 460ZM628 330C680 300 690 400 660 450C642 480 618 480 608 460Z"/>`,
  `<path fill="${SKIN}" d="${HEAD}"/>`,
  `<clipPath id="head"><path d="${HEAD}"/></clipPath>`,
  `<g stroke="${SHINE}" stroke-width="2.5"><g clip-path="url(#head)">`,
];
for (let i = 0; i < ROWS; i++) {
  const side = (i - (ROWS - 1) / 2) / ((ROWS - 1) / 2); // -1 at the left ear, 1 at the right
  const angle = side * 1.72;
  const h = [G[0] + 250 * Math.sin(angle), 285 - 255 * Math.cos(angle)];
  const row = bezier([h, [G[0] + side * 262, 250 + 60 * Math.abs(side)], [G[0] + side * 190, 470], [G[0] + side * 34, G[1]]]);
  parts.push(plait(row, (t) => 68 - 36 * t));
}
parts.push("</g>");
parts.push(plait(bezier([[380, 610], [380, 740], [425, 830], [395, 975]]), (t) => 124 - 40 * t));
parts.push("</g>");

const cuff = (x, y, w, h, colour, turn = 0) =>
  `<rect x="${n(x - w / 2)}" y="${n(y - h / 2)}" width="${w}" height="${h}" rx="${h / 2}" fill="${colour}" transform="rotate(${turn} ${n(x)} ${n(y)})"/>`;
parts.push(cuff(380, 604, 132, 30, HIBISCUS), cuff(380, 634, 122, 24, WHITE));
parts.push(cuff(402, 940, 98, 30, WHITE, 12));

fs.writeFileSync(
  path.join(__dirname, "../site/braids.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 1000" fill="${PLUM}">${parts.join("")}</svg>\n`
);
