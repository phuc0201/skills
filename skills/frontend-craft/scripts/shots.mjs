#!/usr/bin/env node
// Full-page screenshots at several widths, plus what can be measured about responsiveness.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const HELP = `Usage: node shots.mjs <url|file> [--out <folder>] [--widths 375,768,1024,1440,1920] [--sweep] [--fold] [--reduced-motion]

Saves <folder>/<width>.jpg (default folder: .design-shots) and reports, per width:
page length in screens, sideways overflow, and on phones and tablets, small touch
targets, fields with text under 16px, text under 12px and a menu left as a row of links, and on large screens, lines
that are too long to read. A file may carry a query, such as page.html?look=a.
Then it tries every 40px from 320 to 1920 for sideways overflow, without screenshots;
this is left out with --widths or --fold unless you add --sweep. --fold captures only the first screen.
--reduced-motion shows the page as people who turned motion off see it.
Set CHROME_PATH when Chrome or Edge is not found. Needs Node.js 22.`;

const HEIGHTS = [[600, 812], [1000, 1024], [1300, 768], [1700, 900], [Infinity, 1080]];
const heightFor = (width) => HEIGHTS.find(([max]) => width < max)[1];
const LIMIT = 15000; // for one browser command
// PNG of a long page full of photos exceeds what Node's WebSocket accepts, and the connection drops.
const IMAGE = { format: "jpeg", quality: 85 };
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function parseArgs(argv) {
  const options = { widths: [375, 768, 1024, 1440, 1920], out: ".design-shots", fold: false };
  let chosen = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--help" || argv[i] === "-h") options.help = true;
    else if (argv[i] === "--fold") options.fold = true;
    else if (argv[i] === "--sweep") options.sweep = true;
    else if (argv[i] === "--reduced-motion") options.reduced = true;
    else if (argv[i] === "--out" && argv[i + 1]) options.out = argv[++i];
    else if (argv[i] === "--widths" && argv[i + 1]) { options.widths = argv[++i].split(",").map(Number); chosen = true; }
    else if (argv[i].startsWith("--") || options.target) throw new Error(`Unexpected argument: ${argv[i]}`);
    else options.target = argv[i];
  }
  if (options.help) return options;
  if (!options.target) throw new Error("Give a URL or an HTML file.");
  if (options.widths.some((w) => !Number.isInteger(w) || w < 200 || w > 4000)) throw new Error("Widths must be whole numbers from 200 to 4000.");
  options.sweep ??= !chosen && !options.fold;
  const [, path, query] = options.target.match(/^([^?#]*)(.*)$/s);
  if (existsSync(options.target)) options.url = pathToFileURL(resolve(options.target)).href;
  else if (path && existsSync(path)) options.url = pathToFileURL(resolve(path)).href + query;
  else if (/^(https?|file):\/\//.test(options.target)) options.url = options.target;
  else throw new Error(`No such file: ${options.target}`);
  return options;
}

export function findBrowser() {
  const env = process.env;
  const windows = [env.PROGRAMFILES, env["PROGRAMFILES(X86)"], env.LOCALAPPDATA].filter(Boolean)
    .flatMap((root) => [join(root, "Google/Chrome/Application/chrome.exe"), join(root, "Microsoft/Edge/Application/msedge.exe")]);
  const unix = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ...["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"].map((name) => `/usr/bin/${name}`)];
  const found = [env.CHROME_PATH, ...windows, ...unix].find((path) => path && existsSync(path));
  if (!found) throw new Error("Chrome or Edge not found. Set CHROME_PATH, or use another browser tool.");
  return found;
}

// Runs inside the page.
function measure() {
  const width = document.documentElement.clientWidth;
  const name = (el) => {
    const label = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("name") || "").trim().replace(/\s+/g, " ").slice(0, 30);
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : el.classList[0] ? `.${el.classList[0]}` : ""}${label ? ` "${label}"` : ""}`;
  };
  const visible = (el) => {
    const box = el.getBoundingClientRect();
    // checkVisibility also knows content inside a closed <details>.
    return box.width > 1 && box.height > 1 && el.checkVisibility({ visibilityProperty: true });
  };
  // Content inside a scrolling or clipping parent does not widen the page.
  const contained = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true;
    return false;
  };
  const all = [...document.body.querySelectorAll("*")].filter(visible);
  const wide = all.filter((el) => el.getBoundingClientRect().right > width + 1 && !contained(el));
  const targets = all.filter((el) => el.matches("a[href], button, select, summary, [role=button], input:not([type=hidden])"));
  const small = targets.filter((el) => {
    // Links inside a sentence are exempt; a control is as large as the label around it.
    if (el.matches("a") && getComputedStyle(el).display === "inline" && el.parentElement.innerText.trim().length > el.innerText.trim().length + 10) return false;
    const area = (el.matches("input") && el.closest("label")) || el;
    const box = area.getBoundingClientRect();
    return box.height < 43.5 || box.width < 43.5;
  });
  const zooms = all.filter((el) => el.matches("select, textarea, input:not([type=radio]):not([type=checkbox]):not([type=range]):not([type=hidden])") && parseFloat(getComputedStyle(el).fontSize) < 16);
  const texts = all.filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1));
  const tiny = texts.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 12);
  // An average letter is about half as wide as the type size.
  const long = texts.filter((el) => {
    const { display, fontSize, columnCount } = getComputedStyle(el), letters = el.clientWidth / (parseFloat(fontSize) * 0.5);
    return !display.startsWith("inline") && columnCount === "auto" && letters > 100 && el.innerText.trim().length > 200;
  });
  // A row of links at the top of a phone screen: the desktop menu kept as it was.
  const menu = all.filter((el) => el.matches("header a[href], nav a[href]") && el.innerText.trim() && el.getBoundingClientRect().top + scrollY < 200 && !el.closest("[popover], dialog, [aria-label*=breadcrumb i]"));
  return {
    menu: menu.map(name),
    tiny: tiny.map(name),
    long: long.map(name),
    length: document.documentElement.scrollHeight,
    overflow: document.documentElement.scrollWidth > width + 1 ? document.documentElement.scrollWidth - width : 0,
    wide: wide.slice(0, 5).map(name),
    small: small.map((el) => { const b = el.getBoundingClientRect(); return `${name(el)} ${Math.round(b.width)}x${Math.round(b.height)}`; }),
    zooms: zooms.map(name),
  };
}

export async function connect(profile) {
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; !(existsSync(portFile) && readFileSync(portFile, "utf8").includes("\n")); i++) {
    if (i > 300) throw new Error("The browser did not start.");
    await sleep(50);
  }
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error("Could not connect to the browser.")); });
  let id = 0, onLoad = () => {};
  const waiting = new Map();
  socket.onclose = () => waiting.forEach((answer) => answer({ error: { message: "the browser connection closed" } }));
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) { waiting.get(message.id)(message); waiting.delete(message.id); }
    else if (message.method === "Page.loadEventFired") onLoad();
  };
  const send = (method, params = {}) => new Promise((done, fail) => {
    const timer = setTimeout(() => fail(new Error(`${method} got no answer in ${LIMIT / 1000} seconds`)), LIMIT);
    waiting.set(++id, (m) => (clearTimeout(timer), m.error ? fail(new Error(`${method}: ${m.error.message}`)) : done(m.result)));
    socket.send(JSON.stringify({ id, method, params }));
  });
  const run = async (fn) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: `(${fn})()`, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  return { send, run, loaded: () => new Promise((done) => (onLoad = done)) };
}

// Wakes lazy images and scroll-triggered content, then returns to the top. Runs inside the page.
export async function settle() {
  const style = document.createElement("style");
  style.textContent = "html{scroll-behavior:auto!important}";
  document.head.append(style);
  document.querySelectorAll("img[loading=lazy]").forEach((img) => (img.loading = "eager"));
  for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  scrollTo(0, 0);
  const images = [...document.images].filter((img) => !img.complete).map((img) => new Promise((r) => (img.onload = img.onerror = r)));
  await Promise.race([Promise.all([document.fonts.ready, ...images]), new Promise((r) => setTimeout(r, 8000))]);
  await new Promise((r) => setTimeout(r, 500));
}

// A bar stuck to the bottom of the screen would be drawn mid-page in a full-page capture. Runs inside the page.
function releaseBottomBars() {
  for (const el of document.body.querySelectorAll("*")) {
    const style = getComputedStyle(el);
    if (style.position === "sticky" && style.bottom !== "auto") { el.style.position = "relative"; el.style.bottom = "auto"; }
  }
}

const list = (items, max = 8) => items.slice(0, max).map((item) => `    ${item}`).concat(items.length > max ? [`    and ${items.length - max} more`] : []).join("\n");

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) return console.log(HELP);
  if (typeof WebSocket === "undefined") throw new Error("Needs Node.js 22 or newer.");
  const browser = findBrowser();
  mkdirSync(options.out, { recursive: true });
  const profile = mkdtempSync(join(tmpdir(), "shots-"));
  const child = spawn(browser, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
  const exited = new Promise((done) => { child.once("exit", done); child.once("error", done); });
  try {
    const { send, run, loaded } = await connect(profile);
    await send("Page.enable");
    if (options.reduced) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    const lengths = {};
    for (const width of options.widths) {
      const height = heightFor(width), touch = width < 1024;
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: touch });
      await send("Emulation.setTouchEmulationEnabled", { enabled: touch });
      const load = loaded();
      const { errorText } = await send("Page.navigate", { url: options.url });
      if (errorText) throw new Error(`Could not open ${options.url}: ${errorText}`);
      await Promise.race([load, sleep(20000)]);
      await run(settle);
      const found = await run(measure);
      lengths[width] = found.length;
      if (!options.fold) await run(releaseBottomBars);
      const clip = { x: 0, y: 0, width, height: Math.min(found.length, 16000), scale: 1 };
      const { data } = await send("Page.captureScreenshot", { ...IMAGE, ...(options.fold ? {} : { captureBeyondViewport: true, clip }) });
      const file = join(options.out, `${width}${options.fold ? "-fold" : ""}.jpg`);
      writeFileSync(file, Buffer.from(data, "base64"));
      console.log(`${width}px  ${found.length}px long, ${(found.length / height).toFixed(1)} screens  ${file}`);
      if (found.overflow) console.log(`  OVERFLOW: ${found.overflow}px wider than the screen\n${list(found.wide)}`);
      if (width < 600 && found.menu.length > 3) console.log(`  Menu not collapsed: ${found.menu.length} links in the phone header, use a menu button\n${list(found.menu)}`);
      if (touch && found.small.length) console.log(`  Touch targets under 44px: ${found.small.length}\n${list(found.small)}`);
      if (touch && found.zooms.length) console.log(`  Field text under 16px (iOS zooms in): ${found.zooms.length}\n${list(found.zooms)}`);
      if (touch && found.tiny.length) console.log(`  Text under 12px: ${found.tiny.length}\n${list(found.tiny)}`);
      if (!touch && found.long.length) console.log(`  Lines over about 100 letters: ${found.long.length}\n${list(found.long)}`);
    }
    if (options.sweep) {
      await send("Emulation.setTouchEmulationEnabled", { enabled: false });
      const bad = [];
      for (let width = 320; width <= 1920; width += 40) {
        await send("Emulation.setDeviceMetricsOverride", { width, height: heightFor(width), deviceScaleFactor: 1, mobile: false });
        await sleep(60);
        const { overflow, wide } = await run(measure);
        if (!overflow) continue;
        const last = bad.at(-1);
        if (last?.to === width - 40) { last.to = width; last.most = Math.max(last.most, overflow); }
        else bad.push({ from: width, to: width, most: overflow, wide });
      }
      console.log(bad.length ? "Between the widths:" : "No sideways overflow at any width from 320 to 1920px.");
      for (const b of bad) console.log(`  OVERFLOW from ${b.from} to ${b.to}px, up to ${b.most}px\n${list(b.wide)}`);
    }
    const phone = options.widths.find((w) => w < 600), desktop = options.widths.find((w) => w >= 1300);
    if (phone && desktop && lengths[phone] > lengths[desktop] * 1.5)
      console.log(`Phone page is ${(lengths[phone] / lengths[desktop]).toFixed(1)} times the desktop length: see "Length is a budget" in references/responsive.md`);
  } finally {
    child.kill();
    await Promise.race([exited, sleep(3000)]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  }
}

if (process.argv[1]?.endsWith("shots.mjs")) main().then(() => process.exit(0), (error) => { console.error(error.message); process.exit(2); });
