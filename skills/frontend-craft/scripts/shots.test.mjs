import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const script = fileURLToPath(new URL("./shots.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 60000 });

test("--reduced-motion reaches the page", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "shots-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const page = join(dir, "page.html");
  writeFileSync(page, `<!doctype html><style>body{margin:0;height:900px}@media (prefers-reduced-motion:reduce){body{height:1234px}}</style>`);
  const args = [page, "--out", join(dir, "out"), "--widths", "1440"];
  const plain = run(...args);
  if (/not found|Node\.js 22/.test(plain.stderr)) return t.skip(plain.stderr);
  assert.match(plain.stdout, /900px long/);
  assert.match(run(...args, "--reduced-motion").stdout, /1234px long/);
});

test("explains bad input", () => {
  assert.match(run("missing.html").stderr, /No such file/);
  assert.match(run().stderr, /Give a URL/);
  assert.match(run("--help").stdout, /Usage/);
});

test("reports responsive faults and leaves sound parts alone", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "shots-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const page = join(dir, "page.html");
  writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0">
    <div id="toowide" style="width:600px;height:10px"></div>
    <div style="overflow-x:auto"><div id="scroller" style="width:2000px;height:10px"></div></div>
    <button id="tiny" style="height:20px">Go</button><button id="fine" style="height:48px;width:90px">Go</button>
    <p>A sentence that holds <a id="inline" href="#">a link</a> in it.</p>
    <details><summary style="height:48px">More options</summary><button id="closed">x</button></details>
    <input id="zoom" style="font-size:13px;height:48px"><input id="ok" style="font-size:16px;height:48px">`);
  const result = run(page, "--out", join(dir, "out"), "--widths", "375,1440");
  if (/not found|Node\.js 22/.test(result.stderr)) return t.skip(result.stderr);
  assert.equal(result.status, 0, result.stderr);
  const [phone, desktop] = result.stdout.split("1440px  ");
  assert.match(phone, /OVERFLOW: 225px[\s\S]*#toowide/);
  assert.doesNotMatch(phone, /#scroller|#fine|#inline|#ok|#closed/);
  assert.match(phone, /under 44px: 1\s+button#tiny/);
  assert.match(phone, /under 16px[^\n]*: 1\s+input#zoom/);
  assert.doesNotMatch(desktop, /OVERFLOW|under/);
  assert.ok(existsSync(join(dir, "out", "375.jpg")) && existsSync(join(dir, "out", "1440.jpg")));
});

test("the sweep finds overflow between the captured widths, and a query reaches the page", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "shots-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const page = join(dir, "page.html");
  writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width"><style>body{margin:0}#mid{height:10px}@media (min-width:820px) and (max-width:900px){#mid{width:1000px}}</style>
    <div id="mid"></div><p id="long">${"word ".repeat(100)}</p><p id="tiny" style="font-size:10px">small</p>
    <script>if (location.search === "?look=a") document.body.style.height = "2222px"</script>`);
  const result = run(`${page}?look=a`, "--out", join(dir, "out"), "--widths", "375,1440", "--sweep");
  if (/not found|Node\.js 22/.test(result.stderr)) return t.skip(result.stderr);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /1440px  2222px long/);
  assert.match(result.stdout, /OVERFLOW from 840 to 880px, up to 160px\s+div#mid/);
  const [phone, desktop] = result.stdout.split("1440px  ");
  assert.match(phone, /Text under 12px: 1\s+p#tiny/);
  assert.doesNotMatch(phone, /Lines over/);
  assert.match(desktop, /Lines over about 100 letters: 1\s+p#long/);
});

test("a desktop menu left in the phone header is reported, a collapsed one is not", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "shots-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const links = ["One", "Two", "Three", "Four"].map((n) => `<a href="#">${n}</a>`).join(" ");
  const shoot = (file, nav) => {
    writeFileSync(join(dir, file), `<!doctype html><meta name="viewport" content="width=device-width"><style>@media (max-width:599px){.hide{display:none}}</style><header><a href="#">Logo</a>${nav}</header>`);
    return run(join(dir, file), "--out", join(dir, "out"), "--widths", "375,1440");
  };
  const row = shoot("row.html", `<nav>${links}</nav>`);
  if (/not found|Node\.js 22/.test(row.stderr)) return t.skip(row.stderr);
  assert.match(row.stdout, /Menu not collapsed: 5 links/);
  assert.equal(row.stdout.match(/Menu not collapsed/g).length, 1, "only on the phone");
  assert.doesNotMatch(shoot("button.html", `<nav class="hide">${links}</nav><button>Menu</button>`).stdout, /Menu not collapsed/);
});
