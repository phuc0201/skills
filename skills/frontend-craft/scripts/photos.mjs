#!/usr/bin/env node
// Finds openly licensed photos, downloads the chosen ones and records their credits. No dependencies.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const HELP = `Usage:
  node photos.mjs search "<english words>" [--source commons|openverse] [--count 12] [--shape wide|tall|square] [--dir images]
  node photos.mjs get <search>/<number> <file-name> [--width 1600] [--dir images]

search  saves numbered previews and sheet.html in <dir>/.candidates/<search>/
get     saves <dir>/<file-name>.jpg (or .png) and adds it to <dir>/CREDITS.md

commons (default) has places, objects and craft; military photos are left out unless you ask for them.
Add a photographer's name to the words to get more from the same series. openverse adds studio-style stock photos,
but allows about 10 new searches a day without an account. Repeating a search is free: it is cached.
All results allow commercial use and editing. Exit codes: 0 done, 1 failed, 2 wrong usage.`;

const AGENT = "frontend-craft-photos/1.0";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plain = (html = "") => html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

async function request(url, tries = 4) {
  let reason;
  for (let i = 0; i < tries; i++) {
    if (i) await sleep(2500 * 2 ** (i - 1));
    try {
      const res = await fetch(url, { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(30000) });
      if (res.ok) return res;
      reason = `HTTP ${res.status}`;
      if (res.status === 429 && url.includes("openverse")) throw new Error("Openverse search limit reached for today; use --source commons");
      const wait = Number(res.headers.get("retry-after"));
      if (res.status === 429 && wait > 0) await sleep(Math.min(wait, 30) * 1000);
      if (res.status < 500 && res.status !== 429) break;
    } catch (e) { if (/limit reached/.test(e.message)) throw e; reason = e.message; }
  }
  throw new Error(`${new URL(url).host}: ${reason}`);
}

export function shapeOf(w, h) { const r = w / h; return r > 1.15 ? "wide" : r < 0.87 ? "tall" : "square"; }

// Armed forces publish so many photos that they bury ordinary clinics, kitchens and schools.
const FORCES = ["army", "navy", "military", "airmen", "sailor", "marines", "force"];
export function commonsQuery(words) {
  const asked = words.toLowerCase().split(/\s+/).some((w) => FORCES.includes(w) || /^(soldier|war|warship|marine)s?$/.test(w));
  return `${words}${asked ? "" : FORCES.map((w) => ` -${w}`).join("")} filetype:bitmap`;
}

export function fromCommons(json) {
  return Object.values(json.query?.pages ?? {}).sort((a, b) => a.index - b.index).flatMap((p) => {
    const i = p.imageinfo?.[0], m = i?.extmetadata ?? {}, license = m.LicenseShortName?.value ?? "";
    if (!/^(CC0|CC BY|Public domain|PD)/i.test(license) || /NC|ND/.test(license)) return [];
    return [{ title: p.title.replace(/^File:|\.\w+$/g, ""), author: plain(m.Artist?.value) || "unknown", license, page: i.descriptionurl, width: i.width, height: i.height, preview: i.thumburl, full: i.url }];
  });
}

export function fromOpenverse(json) {
  return (json.results ?? []).filter((r) => !/nc|nd/.test(r.license)).map((r) => ({
    title: r.title ?? "untitled", author: r.creator ?? "unknown", license: r.license === "cc0" || r.license === "pdm" ? r.license.toUpperCase() : `CC ${r.license.toUpperCase()} ${r.license_version ?? ""}`.trim(),
    page: r.foreign_landing_url, width: r.width, height: r.height, preview: `https://api.openverse.org/v1/images/${r.id}/thumb/`, full: `https://api.openverse.org/v1/images/${r.id}/thumb/?full_size=true&compressed=false`,
  }));
}

async function search(words, { source = "commons", count = 12, shape, dir }) {
  const name = slug(`${words}${source === "openverse" ? " ov" : ""}${shape ? ` ${shape}` : ""}`), folder = join(dir, ".candidates", name), listFile = join(folder, "list.json");
  let list;
  if (existsSync(listFile)) list = JSON.parse(readFileSync(listFile, "utf8"));
  else {
    if (source === "openverse") {
      const p = new URLSearchParams({ q: words, license_type: "commercial,modification", category: "photograph", size: "large", page_size: "20", ...(shape && { aspect_ratio: shape }) });
      list = fromOpenverse(await (await request(`https://api.openverse.org/v1/images/?${p}`)).json());
    } else if (source === "commons") {
      // The REST search stays up when the action API's search reports "too busy".
      const wiki = "https://commons.wikimedia.org/w";
      const hits = (await (await request(`${wiki}/rest.php/v1/search/page?${new URLSearchParams({ q: commonsQuery(words), limit: "50" })}`)).json()).pages ?? [];
      if (!hits.length) throw new Error("no photos found; try fewer or more general English words");
      const p = new URLSearchParams({ action: "query", format: "json", pageids: hits.map((h) => h.id).join("|"), prop: "imageinfo", iiprop: "url|size|extmetadata", iiurlwidth: "500" });
      const json = await (await request(`${wiki}/api.php?${p}`)).json();
      for (const [i, h] of hits.entries()) if (json.query?.pages?.[h.id]) json.query.pages[h.id].index = i;
      list = fromCommons(json).filter((r) => r.width >= 1200);
    } else throw Object.assign(new Error(`unknown source ${source}`), { usage: true });
    if (shape) list = list.filter((r) => shapeOf(r.width, r.height) === shape);
    list = list.slice(0, count);
    if (!list.length) throw new Error("no photos found; try fewer or more general English words");
    mkdirSync(folder, { recursive: true });
    const queue = [...list.entries()];
    await Promise.all(Array.from({ length: 3 }, async () => {
      for (let next; (next = queue.shift()); ) {
        const [i, r] = next;
        try { writeFileSync(join(folder, `${i + 1}.jpg`), Buffer.from(await (await request(r.preview)).arrayBuffer())); } catch { r.broken = true; }
      }
    }));
    writeFileSync(listFile, JSON.stringify(list, null, 1));
    writeFileSync(join(folder, "sheet.html"), `<!doctype html><meta charset="utf-8"><style>body{margin:12px;font:15px system-ui;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}figure{margin:0}img{width:100%;height:230px;object-fit:contain;background:#ddd}</style>${list.map((r, i) => (r.broken ? "" : `<figure><img src="${i + 1}.jpg"><figcaption><b>${i + 1}</b> ${r.width}x${r.height}</figcaption></figure>`)).join("")}`);
  }
  console.log(list.map((r, i) => (r.broken ? null : `${name}/${i + 1}  ${r.width}x${r.height}  ${r.license}  ${r.title.slice(0, 70)}  by ${r.author.slice(0, 40)}`)).filter(Boolean).join("\n"));
  console.log(`\nLook before choosing: ${join(folder, "sheet.html")}`);
}

async function get(ref, fileName, { width = 1600, dir }) {
  const [name, number] = ref.split("/"), listFile = join(dir, ".candidates", name, "list.json");
  const photo = existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8"))[number - 1] : null;
  if (!photo) throw Object.assign(new Error(`no candidate ${ref} in ${dir}; run search first`), { usage: true });
  // Commons serves only some widths, so step up to the next one.
  const step = [500, 960, 1280, 1920, 3840].find((s) => s >= width) ?? 3840;
  const url = photo.preview.includes("wikimedia.org") && step < photo.width ? photo.preview.replace(/\/\d+px-/, `/${step}px-`) : photo.full;
  const res = await request(url), type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) throw new Error(`expected an image, got ${type}`);
  const file = `${slug(fileName.replace(/\.\w+$/, ""))}.${type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg"}`, bytes = Buffer.from(await res.arrayBuffer());
  writeFileSync(join(dir, file), bytes);
  const credits = join(dir, "CREDITS.md"), old = existsSync(credits) ? readFileSync(credits, "utf8") : "# Photo credits\n\n";
  writeFileSync(credits, `${old.split("\n").filter((l) => !l.startsWith(`- ${file}:`)).join("\n").trimEnd()}\n${old.includes("\n- ") ? "" : "\n"}- ${file}: "${photo.title}" by ${photo.author}, ${photo.license}, ${photo.page}\n`);
  console.log(`${join(dir, file)}  ${Math.round(bytes.length / 1024)} KB  ${photo.license}, ${photo.author}`);
}

if (process.argv[1]?.endsWith("photos.mjs")) {
  const words = [], opt = {};
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) argv[i].startsWith("--") ? (opt[argv[i].slice(2)] = argv[++i]) : words.push(argv[i]);
  opt.dir = resolve(opt.dir ?? "images");
  if (opt.count) opt.count = Number(opt.count);
  if (opt.width) opt.width = Number(opt.width);
  const [command, a, b] = words;
  const run = command === "search" && a ? search(a, opt) : command === "get" && a && b ? get(a, b, opt) : null;
  if (!run) { console.log(HELP); process.exitCode = "help" in opt ? 0 : 2; }
  else run.catch((e) => { console.error(`photos: ${e.message}`); process.exitCode = e.usage ? 2 : 1; });
}
