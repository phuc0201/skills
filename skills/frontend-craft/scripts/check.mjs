#!/usr/bin/env node
// Compares frontend code with the approved choices in DESIGN.md. No dependencies.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const HELP = `Usage: node check.mjs [options] [files...]

  (no files)      check lines changed since HEAD, plus untracked files
  --since <ref>   check lines changed since <ref>, plus untracked files
  --all           check the whole project
  --inventory     count the colors, radii, shadows and fonts in use; needs no DESIGN.md
  --root <dir>    project folder (default: current folder)
  --design <file> default: <root>/DESIGN.md
  --offline       skip the Google Fonts language lookup

Put "craft-ignore" in a comment on a line, or on the line above, to exempt it.
Exit codes: 0 no errors, 1 errors found, 2 could not check.`;

const STYLE = new Set([".css", ".scss", ".sass", ".less", ".pcss"]);
const MARKUP = new Set([".jsx", ".tsx", ".vue", ".svelte", ".html", ".astro"]);
const SCRIPT = new Set([".js", ".ts", ".mjs"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", "out", "coverage", "public", "vendor"]);
const hidden = (path) => path.split(/[\\/]/).some((p) => p.startsWith(".") && p !== "." && p !== "..");
const scannable = (f) => [STYLE, MARKUP, SCRIPT].some((s) => s.has(extname(f))) && !/\.(test|spec|config|d)\.[a-z]+$|\.min\./.test(f);

const TW_RADII = { none: 0, xs: 2, sm: 4, "": 4, md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24, "4xl": 32, full: 9999 };
const HUES = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PALETTE = new RegExp(`(?:^|[\\s"'\`:!])(?:bg|text|border(?:-[trblxyse])?|ring|outline|fill|stroke|from|via|to|divide|accent|caret|decoration|placeholder|shadow)-((?:${HUES})-\\d{2,3})\\b`, "g");
const GENERIC = /^(inherit|initial|unset|revert|serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|-apple-system|BlinkMacSystemFont|math|emoji)$/i;
const SAMPLES = { vi: "ếỡậđƯỵ", en: "Aaz", fr: "éçœ", de: "äßü", es: "ñ¿", pl: "łżę", cs: "řěů", tr: "ğışİ", ru: "Яжы", uk: "їєґ", el: "Ωήξ", ja: "あア日", ko: "한글", zh: "中文", th: "กขค", ar: "عرب", he: "אבג", hi: "अआक" };

// ---------- values ----------

export function toPx(value) {
  const v = String(value).trim().toLowerCase();
  if (v === "full" || v === "50%" || v === "100%" || v === "infinity") return 9999;
  const m = v.match(/^(-?[\d.]+)(px|rem|em)?$/);
  if (!m) return null;
  return Math.min(parseFloat(m[1]) * (m[2] === "rem" || m[2] === "em" ? 16 : 1), 9999);
}

const normShadow = (v) => v.toLowerCase().replace(/_/g, " ").replace(/\s*,\s*/g, ",").replace(/\s+/g, " ").replace(/\b0px\b/g, "0").trim();
const normFont = (v) => v.toLowerCase().replace(/ variable$/, "");
const normColor = (v) => v.toLowerCase().replace(/[\s_]+/g, "");

function isRing(shadow) {
  // "0 0 0 3px color" is a focus ring and "inset 4px 0 0 color" is a line; neither is depth.
  return normShadow(shadow).split(/,(?![^(]*\))/).every((part) => /^((inset )?0 0 0 |inset \S+ \S+ 0 )/.test(part));
}

export function contrast(a, b) {
  const lum = (hex) => {
    let h = hex.replace("#", "");
    if (h.length === 3) h = [...h].map((c) => c + c).join("");
    if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`contrast pairs need opaque hex colors, got "${hex}"`);
    const [r, g, bl] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// ---------- scanning ----------

function blankComments(text) {
  const blank = (m) => m.replace(/[^\n]/g, " ");
  return text
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/(^|\s)\/\/[^\n]*/g, blank);
}

// The parts of a markup line that can hold utility classes.
function classText(line) {
  const quoted = [...line.matchAll(/(["'`])((?:(?!\1).)*)\1/g)].map((m) => m[2]);
  const tokens = line.trim().split(/\s+/);
  const bare = tokens.length && tokens.every((t) => /^[\w:\-[\]/().#%,!&>*="'`]+$/.test(t)) && tokens.some((t) => /\w-\w/.test(t));
  return bare ? [...quoted, line] : quoted;
}

function utilities(text, tokens, add) {
  for (const word of new Set(text.split(/[\s"'`]+/))) {
    const cls = word.replace(/^(?:[\w-]+(?:\[[^\]]*\])?:|\[[^\]]*\]:)+/, "").replace(/^!|!$/g, "");
    let m = cls.match(/^rounded(?:-(?:[trblse]|tl|tr|bl|br|ss|se|es|ee))?(?:-(.+))?$/);
    if (m) {
      const size = m[1] ?? "";
      const arbitrary = size.match(/^\[(.+)\]$/)?.[1];
      if (/^\(--/.test(size) || /var\(|calc\(|inherit/.test(arbitrary ?? "")) continue;
      add("radius", arbitrary ?? tokens.radius[size || "DEFAULT"] ?? TW_RADII[size] ?? `unknown:${cls}`, cls);
      continue;
    }
    m = cls.match(/^(?:drop-)?shadow(?:-(2xs|xs|sm|md|lg|xl|2xl|inner|\[.+\]|[a-z][\w-]*))?$/);
    if (m) {
      const size = m[1] ?? "";
      const custom = tokens.shadow[size || "DEFAULT"];
      if (size === "none") continue;
      if (size.startsWith("[")) {
        const v = size.slice(1, -1);
        if (!/^(var\(|#|rgb|color:)/.test(v) && !isRing(v)) add("shadow", v, cls);
      } else if (custom) add("shadow", custom, cls);
      else if (size === "" || /^(2xs|xs|sm|md|lg|xl|2xl|inner)$/.test(size)) add("shadow", cls, cls);
    }
  }
}

export function scan(file, text, tokens = { radius: {}, shadow: {}, color: {} }) {
  const found = [];
  const raw = text.split("\n");
  const ignored = (i) => /craft-ignore/.test(raw[i]) || (i > 0 && /craft-ignore/.test(raw[i - 1]));
  const isStyle = STYLE.has(extname(file));

  // Pull a declaration that spans lines onto its first line, keeping line numbers.
  const code = blankComments(text).replace(/(box-shadow|font-family|--shadow[\w-]*|--font-[\w-]+)\s*:[^;{}]*/g, (m) => {
    const breaks = m.split("\n").length - 1;
    return isStyle && breaks ? m.replace(/\s*\n\s*/g, " ") + "\n".repeat(breaks) : m;
  });

  code.split("\n").forEach((line, i) => {
    if (ignored(i)) return;
    const seen = new Set();
    const add = (type, value, shown) => {
      const key = `${type}|${value}|${shown}`;
      if (!seen.has(key)) { seen.add(key); found.push({ type, value: String(value), shown, line: i + 1 }); }
    };

    // Colors. Browsers accept only a literal in theme-color.
    if (/theme-color/.test(line)) return;
    for (const m of line.matchAll(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi)) {
      const before = line.slice(0, m.index);
      if (/(href|to|id|xlinkHref|xlink:href)=["'{`]*[^"'`]*$|url\(["']?$|&$/i.test(before)) continue;
      if (isStyle && (!before.includes(":") || /^[^;}]*\{/.test(line.slice(m.index + m[0].length)))) continue;
      if (!isStyle && !/["'`[\s_,(:]$/.test(before)) continue;
      add("color", m[0], m[0]);
    }
    for (const m of line.matchAll(/\b(?:rgba?|hsla?|oklch|oklab|lch|lab|hwb)\((?!\s*(?:from\s+)?var\()[^)]*\)/gi)) {
      if (/\d/.test(m[0]) && !m[0].includes("${")) add("color", m[0], m[0]);
    }
    for (const m of line.matchAll(PALETTE)) if (!tokens.color[m[1]]) add("palette", m[1], m[0].trim().replace(/^["'`:!]+/, ""));

    // CSS declarations, plus the same properties in JS style and theme objects
    for (const m of line.matchAll(/(?:^|[\s;{"'])(border(?:-[a-z]+)*-radius|--radius[\w-]*)\s*:\s*([^;}"']+)/g))
      for (const part of m[2].replace("!important", "").split(/[\s/]+/).filter(Boolean)) {
        if (toPx(part) !== null) add("radius", part, `${m[1]}: ${part}`);
      }
    for (const m of line.matchAll(/\bborder(?:Top|Bottom|Start|End)?(?:Left|Right|Start|End)?Radius\w*\s*[:=]\s*\{?\s*["']?([\d.]+(?:px|rem|em|%)?)/g)) add("radius", m[1], m[0].trim());
    for (const m of line.matchAll(/(?:^|[\s;{"'])(box-shadow|--shadow[\w-]*)\s*:\s*([^;}]+)/g)) {
      const v = m[2].trim();
      if (!/^(none|inherit|initial|unset|var\()/.test(v) && !isRing(v)) add("shadow", v, `${m[1]}: ${v}`);
    }
    for (const m of line.matchAll(/\bboxShadow\w*\s*:\s*["'`]([^"'`]+)["'`]/g))
      if (!/^(none|var\()/.test(m[1]) && !isRing(m[1])) add("shadow", m[1], m[0]);

    // Fonts: only the first family counts, the rest are fallbacks
    const fonts = [...line.matchAll(/(?:font-family|--font-[\w-]+|fontFamily\w*)\s*:\s*([^;}]+)/g)].map((m) => m[1].trim().replace(/^[[`"']+/, "").split(/[,"'`\]]/)[0].trim());
    for (const m of line.matchAll(/[?&]family=([^&"':;)]+)/g)) fonts.push(decodeURIComponent(m[1]).replace(/\+/g, " "));
    for (const m of line.matchAll(/(?:^|[\s;{])font\s*:\s*[^;}"']*\d[^;}"']*["']([^"']+)["']/g)) fonts.push(m[1]);
    for (const m of line.matchAll(/["']@fontsource(?:-variable)?\/([\w-]+)/g)) fonts.push(m[1].replace(/-/g, " "));
    const next = line.match(/import\s*\{([^}]+)\}\s*from\s*["']next\/font\/google["']/);
    if (next) fonts.push(...next[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0].replace(/_/g, " ")));
    for (const f of fonts) if (/^[A-Za-z][\w -]*$/.test(f) && !GENERIC.test(f)) add("font", f, f);

    if (isStyle) { const apply = line.match(/@apply\s+([^;]+)/); if (apply) utilities(apply[1], tokens, add); }
    else for (const part of classText(line)) utilities(part, tokens, add);
  });
  return found;
}

export function structure(file, text, design = {}) {
  const warnings = [];
  const lines = text.split("\n").length;
  const max = design.maxLines ?? 250;
  if (MARKUP.has(extname(file)) && lines > max) warnings.push({ line: 1, message: `${lines} lines (over ${max}); does it hold more than one responsibility?` });

  if (/\.[jt]sx$/.test(file)) {
    const starts = [...text.matchAll(/^(?:export\s+(?:default\s+)?)?(?:function|const)\s+([A-Z]\w*)\b/gm)]
      .map((m) => ({ name: m[1], line: text.slice(0, m.index).split("\n").length }));
    const big = starts.filter((s, i) => (starts[i + 1]?.line ?? lines) - s.line > 60);
    if (big.length > 1) warnings.push({ line: big[1].line, message: `several large components in one file: ${big.map((b) => b.name).join(", ")}` });
  }

  if (design.featureRoot) {
    const root = design.featureRoot.replace(/\/$/, "");
    const path = file.split(sep).join("/");
    const own = path.startsWith(`${root}/`) ? path.slice(root.length + 1).split("/")[0] : null;
    for (const m of text.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      const target = m[1].startsWith(".") ? join(dirname(path), m[1]).split(sep).join("/") : m[1].replace(/^[@~]\//, `${root.split("/").slice(0, -1).join("/")}/`);
      if (!target.startsWith(`${root}/`)) continue;
      const [feature, ...inside] = target.slice(root.length + 1).split("/");
      if (feature !== own && inside.length && !/^index(\.\w+)?$/.test(inside.join("/")))
        warnings.push({ line: text.slice(0, m.index).split("\n").length, message: `imports the inside of feature "${feature}" (${m[1]}); import from its index` });
    }
  }
  return warnings;
}

// ---------- names ----------

// Vietnamese words typed without accents. Only pairs: single syllables ("an", "the", "to") are English words too.
const VI_NAMES = new Set(("bai viet,bang gia,bao cao,binh luan,bo loc,bo suu,cai dat,cam ket,cam nhan,cau chuyen,cau hoi,chan trang,chi tiet,chinh sach,chung toi,cua hang,dang ky,dang nhap,dang xuat,danh gia,danh muc,danh sach,dat ban,dat hang,dat lich,dat mua,dau trang,dia chi,dich vu,dien thoai,doanh thu,doi tac,don hang,gia tien,giao hang,gio hang,gioi thieu,hinh anh,hoa don,hoc vien,khach hang,khoa hoc,kho hang,khuyen mai,lich hen,lich su,lien he,mau sac,mua hang,mua ngay,nguoi dung,nguon goc,nhan vien,noi dung,nut bam,phong kham,quan ly,quy trinh,san pham,sap xep,so luong,tai khoan,thanh ben,thanh toan,thong bao,thong ke,thong tin,thu vien,thuc don,tieu de,tim kiem,tin tuc,tong tien,trang chu,trang thai,tu van,tuyen dung,van chuyen,xem them").split(","));
const VI_JOINED = new Set([...VI_NAMES].map((n) => n.replace(" ", "")).filter((n) => n.length >= 7));

export function notEnglish(name) {
  if (/(?![A-Za-z])\p{L}/u.test(name)) return true;
  const words = name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter(Boolean);
  return words.some((w, i) => VI_JOINED.has(w) || VI_NAMES.has(`${w} ${words[i + 1]}`));
}

// Names the code gives to things: variables, functions, components, types, classes, custom properties. Not text or ids, which users can see.
export function namesIn(file, text) {
  const raw = text.split("\n"), found = [];
  const word = "[\\p{L}_$][\\p{L}\\p{N}_$-]*";
  const declared = new RegExp(`(?<![\\p{L}\\p{N}_.-])(?:const|let|var|function|class|interface|enum|type)\\s+([\\p{L}_$][\\p{L}\\p{N}_$]*)(?=\\s*[=(:<{;]|\\s+(?:extends|implements)\\b)`, "gu");
  blankComments(text).split("\n").forEach((line, i) => {
    if (/craft-ignore/.test(raw[i]) || (i > 0 && /craft-ignore/.test(raw[i - 1]))) return;
    const names = [...line.matchAll(new RegExp(`(?<![\\p{L}\\p{N}_-])--(${word})\\s*:`, "gu"))].map((m) => m[1]);
    if (STYLE.has(extname(file))) for (const m of line.replace(/url\([^)]*\)|(["']).*?\1/g, "").matchAll(new RegExp(`\\.(${word})`, "gu"))) names.push(m[1]);
    else {
      for (const m of line.matchAll(declared)) names.push(m[1]);
      for (const m of line.matchAll(/\bclass(?:Name)?=["']([^"']*)["']/g)) names.push(...m[1].split(/\s+/));
    }
    for (const name of new Set(names)) found.push({ name, line: i + 1 });
  });
  return found;
}

// ---------- design ----------

export function readDesign(markdown) {
  const block = markdown.match(/```json\s+craft\s*\n([\s\S]*?)\n\s*```/);
  if (!block) throw new Error('DESIGN.md has no "```json craft" block');
  const d = JSON.parse(block[1]);
  for (const key of ["languages", "tokenFiles", "radii", "shadows", "fonts"])
    if (!Array.isArray(d[key])) throw new Error(`DESIGN.md: "${key}" must be a list`);
  return d;
}

export function readTokens(texts) {
  const tokens = { radius: {}, shadow: {}, color: {} };
  for (const text of texts)
    for (const m of blankComments(text).matchAll(/--(radius|shadow|color)(?:-([\w-]+))?\s*:\s*([^;}]+)/g))
      if (!m[3].trim().startsWith("var(")) tokens[m[1]][m[2] ?? "DEFAULT"] = m[3].trim();
  return tokens;
}

export function judge(item, design, isTokenFile) {
  const { type, value, shown } = item;
  if (type === "color") {
    if (isTokenFile || (design.colors ?? []).some((c) => normColor(c) === normColor(value))) return null;
    return `color ${shown} is written outside the token files`;
  }
  if (type === "palette") {
    if ((design.palette ?? []).some((p) => value === p || value.startsWith(`${p}-`))) return null;
    return `${shown} uses the framework's stock palette, not the project's tokens`;
  }
  if (type === "radius") {
    if (value.startsWith("unknown:")) return `${shown} is not defined in the token files`;
    const px = toPx(value);
    if (px === 0 || (px !== null && design.radii.some((r) => toPx(r) === px))) return null;
    return `corner ${shown} is outside the approved radii (${design.radii.join(", ") || "square only"})`;
  }
  if (type === "shadow") {
    if (design.shadows.some((s) => normShadow(s) === normShadow(value))) return null;
    return `shadow ${shown} is outside the approved depth (${design.depth ?? "see DESIGN.md"})`;
  }
  if (type === "font") {
    if (design.fonts.some((f) => normFont(f) === normFont(value))) return null;
    return `font "${shown}" is not in DESIGN.md`;
  }
  return null;
}

export function missingCharacters(css, sample) {
  const ranges = [...css.matchAll(/unicode-range:\s*([^;]+)/g)].flatMap((m) => m[1].split(",")).map((r) => {
    const [a, b] = r.trim().replace(/^U\+/i, "").split("-");
    return a.includes("?") ? [parseInt(a.replace(/\?/g, "0"), 16), parseInt(a.replace(/\?/g, "F"), 16)] : [parseInt(a, 16), parseInt(b ?? a, 16)];
  });
  return [...sample].filter((ch) => !ranges.some(([lo, hi]) => ch.codePointAt(0) >= lo && ch.codePointAt(0) <= hi));
}

async function checkFonts(design, offline) {
  const errors = [], warnings = [];
  await Promise.all(design.fonts.map(async (font) => {
    if (offline) return warnings.push(`font "${font}": language support not verified (offline)`);
    let css;
    try {
      const res = await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(font.replace(/ Variable$/, ""))}`, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36" },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return warnings.push(`font "${font}": not on Google Fonts, verify its language support by hand`);
      css = await res.text();
    } catch { return warnings.push(`font "${font}": language support not verified (no network)`); }
    for (const lang of design.languages) {
      const sample = SAMPLES[lang.toLowerCase().split("-")[0]];
      if (!sample) { warnings.push(`font "${font}": no sample text for "${lang}", verify by hand`); continue; }
      const missing = missingCharacters(css, sample);
      if (missing.length) errors.push(`font "${font}" does not support ${lang}: missing ${missing.join(" ")}`);
    }
  }));
  return { errors, warnings };
}

// ---------- files ----------

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || SKIP_DIRS.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.isFile()) out.push(p);
  }
  return out;
}

function changedFiles(root, ref) {
  const git = (...a) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\0").filter(Boolean);
  const untracked = git("ls-files", "-z", "--others", "--exclude-standard");
  let tracked;
  try { tracked = git("diff", "-z", "--name-only", "--relative", "--diff-filter=d", ref); }
  catch (e) { if (ref !== "HEAD") throw e; tracked = git("ls-files", "-z"); } // no commits yet
  return [...new Set([...tracked, ...untracked])].filter((f) => !hidden(f)).map((f) => join(root, f));
}

function existedAt(root, ref, path) {
  try { execFileSync("git", ["-C", root, "cat-file", "-e", `${ref}:./${path}`], { stdio: "ignore" }); return true; } catch { return false; }
}

// Line numbers added or edited since ref; null when the whole file is new.
function changedLines(root, ref, file) {
  const git = (...a) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  try { git("cat-file", "-e", `${ref}:./${relative(root, file).split(sep).join("/")}`); } catch { return null; }
  const lines = new Set();
  for (const m of git("diff", "-U0", "--no-color", "--no-ext-diff", ref, "--", file).matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm))
    for (let i = 0; i < Number(m[2] ?? 1); i++) lines.add(Number(m[1]) + i);
  return lines;
}

function inventory(files, root) {
  const tokens = readTokens(files.filter((f) => STYLE.has(extname(f))).map((f) => readFileSync(f, "utf8")));
  const counts = {};
  for (const f of files)
    for (const { type, value, shown } of scan(relative(root, f), readFileSync(f, "utf8"), tokens)) {
      const px = type === "radius" ? toPx(value) : null;
      const key = px === null ? (type === "color" ? normColor(value) : shown) : px === 9999 ? "full" : `${px}px`;
      const entry = ((counts[type] ??= {})[key] ??= { uses: 0, files: new Set() });
      entry.uses++; entry.files.add(f);
    }
  console.log(`Inventory of ${files.length} files`);
  for (const [type, label] of [["color", "Literal colors"], ["palette", "Stock palette classes"], ["radius", "Radii"], ["shadow", "Shadows"], ["font", "Fonts"]]) {
    const rows = Object.entries(counts[type] ?? {}).sort((a, b) => b[1].uses - a[1].uses);
    console.log(`\n${label} (${rows.length} distinct)`);
    for (const [v, e] of rows.slice(0, 25)) console.log(`  ${String(e.uses).padStart(4)} uses in ${String(e.files.size).padStart(3)} files  ${v}`);
    if (rows.length > 25) console.log(`  ... and ${rows.length - 25} more`);
  }
}

async function main(argv) {
  const opt = { files: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (["--all", "--inventory", "--offline", "--help"].includes(a)) opt[a.slice(2)] = true;
    else if (["--root", "--design", "--since"].includes(a)) { if (!argv[i + 1]) throw new Error(`${a} needs a value`); opt[a.slice(2)] = argv[++i]; }
    else if (a.startsWith("-")) throw new Error(`unknown option ${a}`);
    else opt.files.push(a);
  }
  if (opt.help) { console.log(HELP); return 0; }
  const root = resolve(opt.root ?? ".");

  let files, byLine = false;
  if (opt.files.length) {
    files = opt.files.map((f) => resolve(root, f));
    const absent = files.filter((f) => !existsSync(f) || !statSync(f).isFile());
    if (absent.length) throw new Error(`not a file: ${absent.join(", ")}`);
  } else if (opt.all || opt.inventory) files = walk(root);
  else {
    try { files = changedFiles(root, opt.since ?? "HEAD"); byLine = true; }
    catch { throw new Error("cannot list changed files with git; name the files or pass --all"); }
  }
  const targets = files.filter((f) => scannable(f));
  if (!targets.length) throw new Error("no scannable frontend files among the targets, so nothing was checked");
  if (opt.inventory) { inventory(targets, root); return 0; }

  const designPath = opt.design ? resolve(opt.design) : join(root, "DESIGN.md");
  if (!existsSync(designPath)) throw new Error(`${designPath} not found`);
  const design = readDesign(readFileSync(designPath, "utf8"));
  const tokenPaths = design.tokenFiles.map((f) => resolve(root, f));
  const lost = tokenPaths.filter((f) => !existsSync(f));
  if (lost.length) throw new Error(`token file not found: ${lost.join(", ")}`);
  const tokens = readTokens(tokenPaths.map((f) => readFileSync(f, "utf8")));

  const errors = [], warnings = [];
  for (const p of design.contrast ?? []) {
    const ratio = contrast(p.fg, p.bg), min = p.min ?? 4.5;
    if (ratio < min) errors.push(`DESIGN.md  ${p.use ?? "text"}: ${p.fg} on ${p.bg} has contrast ${ratio.toFixed(2)}, needs ${min}`);
  }
  if (!design.contrast?.length) warnings.push("DESIGN.md  no contrast pairs listed, so contrast was not checked");
  const fonts = await checkFonts(design, opt.offline);
  errors.push(...fonts.errors.map((m) => `DESIGN.md  ${m}`));
  warnings.push(...fonts.warnings.map((m) => `DESIGN.md  ${m}`));

  const ref = opt.since ?? "HEAD", allowed = new Set(design.allowedNames ?? []), judged = new Set();
  for (const f of targets) {
    const text = readFileSync(f, "utf8"), name = relative(root, f);
    const touched = byLine ? changedLines(root, ref, f) : null;
    // Each new folder and file name once; folders the project already had are left alone.
    if (!touched) name.split(sep).forEach((part, i, parts) => {
      const path = parts.slice(0, i + 1).join("/");
      if (judged.has(path)) return;
      judged.add(path);
      if (!notEnglish(part) || allowed.has(part) || (byLine && existedAt(root, ref, path))) return;
      errors.push(`${path}  ${i < parts.length - 1 ? "folder" : "file"} name "${part}" is not English`);
    });
    for (const n of namesIn(name, text))
      if ((!touched || touched.has(n.line)) && notEnglish(n.name) && !allowed.has(n.name)) errors.push(`${name}:${n.line}  name "${n.name}" is not English`);
    for (const item of scan(name, text, tokens)) {
      if (touched && !touched.has(item.line)) continue;
      const message = judge(item, design, tokenPaths.includes(f));
      if (message) errors.push(`${name}:${item.line}  ${message}`);
    }
    for (const w of structure(name, text, design)) warnings.push(`${name}:${w.line}  ${w.message}`);
  }

  if (errors.length) console.log(`ERRORS (fix these)\n${errors.map((e) => `  ${e}`).join("\n")}\n`);
  if (warnings.length) console.log(`WARNINGS (use judgement)\n${warnings.map((e) => `  ${e}`).join("\n")}\n`);
  console.log(`${targets.length} files checked: ${errors.length} errors, ${warnings.length} warnings`);
  return errors.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href || process.argv[1]?.endsWith("check.mjs")) {
  main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(`check: ${e.message}`); process.exitCode = 2; });
}
