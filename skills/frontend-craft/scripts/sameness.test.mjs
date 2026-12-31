import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./sameness.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 60000 });
const names = ["Services", "Prices", "People", "Questions", "Contact"], filler = "Some words about this part of the page. ".repeat(4);
const page = (css, extra = "") => `<!doctype html><style>body{margin:0;font:16px sans-serif}section{padding:60px 120px;min-height:200px}h2{font-size:32px;margin:0}${css}</style><main>${names.map((n) => `<section id="${n}"><h2>${n}</h2><p>${n}: ${filler}</p><a href="#">Open ${n}</a></section>`).join("")}</main>${extra}`;

test("a templated page is named as such, a composed one is not, and recolors are caught", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "sameness-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const write = (name, html) => { writeFileSync(join(dir, name), html); return join(dir, name); };
  const image = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"/>')}`;
  const photo = (n) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="300"/>`)}")`;
  const flat = write("flat.html", page("#Prices{background:#f8f9fa}p{font-size:14px}", `<img src="${image}"><img src="${image}"><img src="gone.jpg">`));
  const recolor = write("recolor.html", page("body{background:#e8f0ea;color:#123}h2{font-family:serif}"));
  const composed = write("composed.html", page(`#Services p{background:${photo(400)};min-height:300px}#People p{background:${photo(401)};min-height:300px}#Contact p{background:${photo(402)};min-height:300px}h2{font-size:28px}#Services h2{font-size:90px}#Prices{background:#123a33;color:#fff;padding-left:500px}#People{background:#e9dcc3;text-align:center}#Questions{padding:150px 700px 60px 300px}#Contact{background:#123a33;color:#fff;padding-left:800px}`));
  const result = run(flat, recolor, composed);
  if (/not found|Node\.js 22/.test(result.stderr)) return t.skip(result.stderr);
  assert.equal(result.status, 1, result.stderr);
  const parts = result.stdout.split(/^(?=\S.*\d sections$)/m);
  assert.equal(parts.length, 3, result.stdout);
  const [first, , third] = parts;
  for (const fault of [/5 sections on one ground/, /5 of 5 sections open the same way/, /largest text is 32px/, /under 15px/, /picture used 2 times/, /0 of 5 sections have a photo/, /does not load: gone\.jpg/]) assert.match(first, fault);
  assert.match(third, /Nothing to flag/);
  assert.match(result.stdout, /SAME COMPOSITION .*flat\.html and .*recolor\.html/);
  assert.doesNotMatch(result.stdout, /SAME COMPOSITION .*composed/);
});

test("explains bad input", () => assert.match(run("missing.html").stderr, /No such file/));
