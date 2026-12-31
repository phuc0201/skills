#!/usr/bin/env node
// Measures what makes a page look templated, and whether several directions are one composition in different paint.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { connect, findBrowser, settle } from "./shots.mjs";

const HELP = `Usage: node sameness.mjs <url|file> [<url|file> ...]

One page: counts grounds, repeated section openings, size contrast, small text, and missing, broken and reused pictures.
Several pages: also compares where they put the same words, to tell directions from recolors.
For pages that must win someone over; tools and dashboards are meant to be even.
Each "look" is a question to settle by eye. Exit codes: 0 nothing found, 1 something found, 2 could not run.
Needs Node.js 22 and Chrome or Edge (CHROME_PATH).`;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function toUrl(target) {
  const [, path, query] = target.match(/^([^?#]*)(.*)$/s);
  if (existsSync(path)) return pathToFileURL(resolve(path)).href + query;
  if (/^(https?|file):\/\//.test(target)) return target;
  throw new Error(`No such file: ${target}`);
}

// Runs inside the page.
function read() {
  const width = document.documentElement.clientWidth;
  const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.left / width, y: b.top + scrollY, w: b.width / width, h: b.height }; };
  const seen = (el) => { const b = el.getBoundingClientRect(); return b.width > 1 && b.height > 1 && el.checkVisibility({ visibilityProperty: true }); };
  const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgba = (color) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
  const words = (el) => el.innerText.trim().replace(/\s+/g, " ");

  const root = document.querySelector("main") ?? document.body;
  // Step through wrappers until there are several blocks side by side.
  let parts = [...root.children].filter(seen);
  while (parts.length === 1 && parts[0].children.length) parts = [...parts[0].children].filter(seen);
  parts = parts.filter((el) => box(el).h > 160 && !/^(SCRIPT|STYLE|NAV)$/.test(el.tagName));

  const ground = (el) => {
    const area = el.offsetWidth * el.offsetHeight;
    const cover = [el, ...el.querySelectorAll("*")].some((c) => {
      const picture = c.matches("img, video, canvas") || /url\(/.test(getComputedStyle(c).backgroundImage);
      return picture && c.offsetWidth * c.offsetHeight > area * 0.6;
    });
    if (cover) return "picture";
    // A band inside the section that fills it counts as its ground.
    const inner = [...el.querySelectorAll("*")].find((c) => c.offsetWidth * c.offsetHeight > area * 0.85 && rgba(getComputedStyle(c).backgroundColor)[3] > 200);
    for (let p = inner ?? el; p; p = p.parentElement) { const c = rgba(getComputedStyle(p).backgroundColor); if (c[3] > 200) return c.slice(0, 3); }
    return [255, 255, 255];
  };
  // Photographs and other picture files, not drawings made in the page.
  const pictured = (el) => [el, ...el.querySelectorAll("*")].some((c) => {
    if (!seen(c) || c.offsetWidth < 160 || c.offsetWidth * c.offsetHeight < 30000) return false;
    return c.matches("img") ? c.naturalWidth > 0 : c.matches("video") || /url\(/.test(getComputedStyle(c).backgroundImage);
  });
  const sections = parts.map((el) => {
    const heading = [...el.querySelectorAll("h1, h2, h3")].find(seen), style = heading && getComputedStyle(heading);
    return { name: heading ? words(heading).slice(0, 40) : el.id || el.className || el.tagName.toLowerCase(), ground: ground(el), pictured: pictured(el), h: box(el).h,
      opening: heading && { x: box(heading).x, size: parseFloat(style.fontSize), align: style.textAlign, down: (box(heading).y - box(el).y) } };
  });

  const texts = [...document.body.querySelectorAll("*")].filter((el) => seen(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const sizes = {};
  for (const el of texts) {
    const size = parseFloat(getComputedStyle(el).fontSize), n = [...el.childNodes].filter((c) => c.nodeType === 3).reduce((s, c) => s + c.textContent.trim().length, 0);
    sizes[size] = (sizes[size] ?? 0) + n;
  }
  const pictures = {};
  for (const img of document.images) if (seen(img) && img.offsetWidth > 40) pictures[img.currentSrc || img.src] = (pictures[img.currentSrc || img.src] ?? 0) + 1;
  const broken = [...document.images].filter((img) => img.complete && !img.naturalWidth && img.getAttribute("src")).map((img) => img.src);
  const places = {};
  for (const el of root.querySelectorAll("h1, h2, h3, h4, p, a, button, li, dt, dd, td, th")) {
    if (!seen(el) || el.querySelector("h1, h2, h3, h4, p, a, button, li")) continue;
    const key = words(el);
    if (key.length > 2 && !(key in places)) places[key] = { x: box(el).x, size: parseFloat(getComputedStyle(el).fontSize) };
  }
  return { sections, sizes, pictures, broken, places };
}

const far = (a, b) => (a === "picture" || b === "picture" ? a !== b : Math.hypot(...a.map((v, i) => v - b[i])) > 24);

export function judgePage({ sections, sizes, pictures, broken = [] }) {
  const looks = [];
  const grounds = sections.reduce((all, s) => (all.every((g) => far(g, s.ground)) ? [...all, s.ground] : all), []);
  if (sections.length >= 4 && grounds.length < 3) looks.push(`${sections.length} sections on ${grounds.length === 1 ? "one ground" : "two grounds"}: give the page high points with a deep, tinted or picture ground`);
  let run = 1, longest = 1;
  sections.slice(1).forEach((s, i) => { run = far(s.ground, sections[i].ground) ? 1 : run + 1; longest = Math.max(longest, run); });
  if (longest >= 4) looks.push(`${longest} sections in a row share the same ground`);

  const opened = sections.filter((s) => s.opening), alike = opened.map((s) => opened.filter((o) => Math.abs(o.opening.x - s.opening.x) < 0.02 && Math.abs(o.opening.size - s.opening.size) < 3 && o.opening.align === s.opening.align && Math.abs(o.opening.down - s.opening.down) < 40));
  const most = alike.sort((a, b) => b.length - a.length)[0] ?? [];
  if (most.length >= 3 && most.length > opened.length / 2) looks.push(`${most.length} of ${opened.length} sections open the same way (same place, same size): ${most.map((s) => `"${s.name}"`).join(", ")}`);

  const entries = Object.entries(sizes).map(([size, n]) => [Number(size), n]), total = entries.reduce((s, [, n]) => s + n, 0);
  if (total > 400) {
    const largest = Math.max(...entries.map(([s]) => s)), body = 16;
    if (largest / body < 3.5) looks.push(`the largest text is ${largest}px, ${(largest / body).toFixed(1)} times a 16px body: too even to have a high point`);
    const small = entries.filter(([s]) => s < 15).reduce((s, [, n]) => s + n, 0) / total;
    if (small > 0.35) looks.push(`${Math.round(small * 100)}% of the text is under 15px: small gray text makes a page look thin`);
  }
  const withPicture = sections.filter((s) => s.pictured).length;
  let bare = [], longestBare = [];
  for (const s of sections) { bare = s.pictured ? [] : [...bare, s.name]; if (bare.length > longestBare.length) longestBare = bare; }
  if (sections.length >= 3 && (withPicture < sections.length / 2 || longestBare.length > 2))
    looks.push(`${withPicture} of ${sections.length} sections have a photo; none in ${longestBare.map((n) => `"${n}"`).join(", ")}: go back to the shot list, unless the subject has nothing to photograph`);
  for (const src of broken) looks.push(`picture does not load: ${src.split("/").pop().slice(0, 60)}`);
  for (const [src, n] of Object.entries(pictures)) if (n > 1) looks.push(`picture used ${n} times: ${src.split("/").pop().slice(0, 60)}`);
  return looks;
}

// Share of the words both pages show that stand in the same column.
export function overlap(a, b) {
  const shared = Object.keys(a.places).filter((k) => k in b.places);
  const all = Math.min(Object.keys(a.places).length, Object.keys(b.places).length);
  if (shared.length < 5 || shared.length < all * 0.4) return null;
  return shared.filter((k) => Math.abs(a.places[k].x - b.places[k].x) < 0.03).length / shared.length;
}

async function main(argv) {
  if (argv.includes("--help")) { console.log(HELP); return 0; }
  if (!argv.length) throw new Error("Give a URL or an HTML file.");
  if (typeof WebSocket === "undefined") throw new Error("Needs Node.js 22 or newer.");
  const urls = argv.map(toUrl), profile = mkdtempSync(join(tmpdir(), "sameness-"));
  const child = spawn(findBrowser(), ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
  const exited = new Promise((done) => { child.once("exit", done); child.once("error", done); });
  let found = 0;
  try {
    const { send, run, loaded } = await connect(profile);
    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    const pages = [];
    for (const [i, url] of urls.entries()) {
      const load = loaded(), { errorText } = await send("Page.navigate", { url });
      if (errorText) throw new Error(`Could not open ${url}: ${errorText}`);
      await Promise.race([load, sleep(20000)]);
      await run(settle);
      const page = await run(read), looks = judgePage(page);
      pages.push(page); found += looks.length;
      console.log(`${argv[i]}  ${page.sections.length} sections`);
      console.log(looks.length ? looks.map((l) => `  look  ${l}`).join("\n") : "  Nothing to flag. Still do the review by eye.");
    }
    for (let i = 0; i < pages.length; i++) for (let j = i + 1; j < pages.length; j++) {
      const share = overlap(pages[i], pages[j]);
      if (share === null || share < 0.7) continue;
      found++;
      console.log(`SAME COMPOSITION  ${argv[i]} and ${argv[j]}: ${Math.round(share * 100)}% of the shared words stand in the same column. Redraw one, do not recolor it.`);
    }
  } finally {
    child.kill();
    await Promise.race([exited, sleep(3000)]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  }
  return found ? 1 : 0;
}

if (process.argv[1]?.endsWith("sameness.mjs")) main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(e.message); process.exit(2); });
