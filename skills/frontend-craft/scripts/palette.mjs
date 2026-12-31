#!/usr/bin/env node
// Judges a palette as a system, and makes the lightness steps of one hue. No dependencies.
import { contrast } from "./check.mjs";

const HELP = `Usage:
  node palette.mjs bg=#fff surface=#f6f7f6 text=#1b211e muted=#59635e line=#d9dedb field=#7d8782 accent=#2f6b4f on-accent=#fff [success=.. warning=.. danger=.. info=..]
  node palette.mjs --ramp "#2f6b4f"

Needs at least bg, text and accent. Other names are listed but not judged.
FAIL breaks readability. "look" is a question to answer by eye.
Exit codes: 0 no FAIL, 1 at least one FAIL, 2 wrong usage.`;

const STATUS = ["success", "warning", "danger", "info"];
const full = (hex) => {
  const h = hex.replace("#", "").toLowerCase();
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(h)) throw new Error(`"${hex}" is not an opaque hex color`);
  return `#${h.length === 3 ? [...h].map((c) => c + c).join("") : h}`;
};

export function toOklch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(full(hex).slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

// Lowers chroma until the color exists on an sRGB screen.
export function toHex({ l, c, h }) {
  for (let chroma = c; ; chroma = Math.max(0, chroma - 0.002)) {
    const a = chroma * Math.cos((h * Math.PI) / 180), b = chroma * Math.sin((h * Math.PI) / 180);
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
    if (chroma > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) continue;
    return `#${rgb.map((v) => { const x = Math.min(1, Math.max(0, v)); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0"); }).join("")}`;
  }
}

const STEPS = { 50: 0.975, 100: 0.945, 200: 0.89, 300: 0.815, 400: 0.72, 500: 0.63, 600: 0.54, 700: 0.46, 800: 0.38, 900: 0.31, 950: 0.23 };
export function ramp(hex) {
  const { c, h } = toOklch(hex);
  // Chroma tapers toward both ends, as pale and dark colors hold less of it.
  return Object.fromEntries(Object.entries(STEPS).map(([step, l]) => [step, toHex({ l, c: c * Math.min(1, (1 - l) / 0.28, l / 0.4), h })]));
}

const apart = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

export function judgePalette(colors) {
  const lch = Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, toOklch(v)]));
  const fails = [], looks = [], pairs = [];
  const pair = (use, fg, bg, min) => {
    if (!colors[fg] || !colors[bg]) return;
    const ratio = contrast(full(colors[fg]), full(colors[bg]));
    pairs.push({ use, fg: full(colors[fg]), bg: full(colors[bg]), min });
    if (ratio < min) fails.push(`${use}: ${fg} on ${bg} is ${ratio.toFixed(2)}, needs ${min}`);
  };
  for (const bg of ["bg", "surface"]) {
    pair(`text on ${bg}`, "text", bg, 4.5);
    pair(`muted text on ${bg}`, "muted", bg, 4.5);
    pair(`field edge on ${bg}`, "field", bg, 3);
    pair(`accent shape on ${bg}`, "accent", bg, 3);
  }
  pair("text on accent", "on-accent", "accent", 4.5);

  const { bg, surface, accent } = lch;
  const neutrals = ["bg", "surface", "line", "field", "muted", "text"].filter((k) => lch[k] && lch[k].c > 0.006 && lch[k].c < 0.06);
  const clash = neutrals.flatMap((a, i) => neutrals.slice(i + 1).map((b) => [a, b])).find(([a, b]) => apart(lch[a].h, lch[b].h) > 50);
  if (clash) looks.push(`neutrals ${clash[0]} and ${clash[1]} lean to different hues (${clash.map((k) => Math.round(lch[k].h)).join("° and ")}°): the page may look assembled`);
  if (surface && full(colors.surface) !== full(colors.bg) && Math.abs(surface.l - bg.l) < 0.012) looks.push("surface and bg are almost the same lightness: the difference will not be seen");
  if (accent.c < 0.05) looks.push("the accent is nearly gray: does the main action stand out by lightness alone?");
  if (bg.c >= accent.c && bg.c > 0.03) looks.push("the ground is as saturated as the accent: does the button still lead?");
  for (const s of STATUS) {
    if (!lch[s]) continue;
    if (accent.c > 0.06 && lch[s].c > 0.06 && apart(accent.h, lch[s].h) < 25) looks.push(`the accent is close in hue to ${s}: can a button be mistaken for a status?`);
    if (lch[s].c > accent.c * 1.6 && accent.c > 0.05) looks.push(`${s} is far more saturated than the accent: does it belong to this palette?`);
  }
  if (lch.success && lch.danger && Math.abs(lch.success.l - lch.danger.l) < 0.06) looks.push("success and danger share a lightness, so color-blind users may not tell them apart: add an icon or word");
  return { fails, looks, pairs };
}

function main(argv) {
  if (argv.includes("--help") || !argv.length) { console.log(HELP); return argv.length ? 0 : 2; }
  if (argv[0] === "--ramp") {
    if (!argv[1]) throw new Error("--ramp needs a color");
    for (const [step, hex] of Object.entries(ramp(argv[1]))) console.log(`${step.padStart(4)}  ${hex}  on white ${contrast(hex, "#ffffff").toFixed(2)}  on black ${contrast(hex, "#000000").toFixed(2)}`);
    return 0;
  }
  const colors = {};
  for (const a of argv) {
    const m = a.match(/^([\w-]+)=(.+)$/);
    if (!m) throw new Error(`expected name=#hex, got "${a}"`);
    colors[m[1]] = full(m[2]);
  }
  for (const k of ["bg", "text", "accent"]) if (!colors[k]) throw new Error(`"${k}" is missing`);
  for (const [k, v] of Object.entries(colors)) { const { l, c, h } = toOklch(v); console.log(`${k.padEnd(12)} ${v}  oklch(${l.toFixed(3)} ${c.toFixed(3)} ${c < 0.002 ? "none" : Math.round(h)})`); }
  const { fails, looks, pairs } = judgePalette(colors);
  console.log("");
  for (const f of fails) console.log(`FAIL  ${f}`);
  for (const l of looks) console.log(`look  ${l}`);
  if (!fails.length && !looks.length) console.log("Nothing to flag. Now look at it on the page.");
  console.log(`\nPairs for DESIGN.md:\n[\n${pairs.map((p) => `  ${JSON.stringify(p)}`).join(",\n")}\n]`);
  return fails.length ? 1 : 0;
}

if (process.argv[1]?.endsWith("palette.mjs")) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(`palette: ${e.message}`); process.exitCode = 2; }
}
