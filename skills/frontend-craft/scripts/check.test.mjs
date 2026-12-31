import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { contrast, judge, missingCharacters, namesIn, notEnglish, readDesign, readTokens, scan, structure, toPx } from "./check.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "check.mjs");
const design = { languages: ["vi"], tokenFiles: [], radii: ["4px", "full"], shadows: ["0 1px 2px rgb(0 0 0 / 0.1)"], depth: "outlined", fonts: ["Be Vietnam Pro"] };
const errors = (file, text, d = design, tokens) => scan(file, text, tokens).map((i) => judge(i, d, false)).filter(Boolean);

test("literal colors are errors in every kind of file", () => {
  assert.equal(errors("a.css", "a { color: #ff0000; }").length, 1);
  assert.equal(errors("a.tsx", '<p style={{ color: "#f00" }} />').length, 1);
  assert.equal(errors("a.tsx", '<p className="bg-[#ff0000]" />').length, 1);
  assert.equal(errors("a.css", "a { color: rgb(1 2 3 / 0.5); }").length, 1);
  assert.equal(errors("a.tsx", '<p className="text-blue-500 hover:bg-red-600" />').length, 2);
});

test("things that look like colors are not", () => {
  assert.deepEqual(errors("a.tsx", '<a href="#add">x</a>'), []);
  assert.deepEqual(errors("a.tsx", '<a href="/page#face">x</a>'), []);
  assert.deepEqual(errors("a.css", "#fade { color: var(--ink); }"), []);
  assert.deepEqual(errors("a.css", "a { fill: url(#abc); }"), []);
  assert.deepEqual(errors("a.tsx", "// was #ff0000\nconst x = 1;"), []);
  assert.deepEqual(errors("a.css", "a { color: rgb(var(--ink)); }"), []);
});

test("theme-color may hold a literal", () => {
  assert.deepEqual(errors("a.html", '<meta name="theme-color" content="#10302e">'), []);
});

test("listed colors and craft-ignore are exempt", () => {
  assert.deepEqual(errors("a.css", "a { color: #1877F2; }", { ...design, colors: ["#1877f2"] }), []);
  assert.deepEqual(errors("a.css", "/* craft-ignore: brand */\na { color: #1877F2; }"), []);
  assert.deepEqual(errors("a.tsx", '<p className="text-gray-500" />', { ...design, palette: ["gray"] }), []);
});

test("only approved corners pass", () => {
  assert.deepEqual(errors("a.tsx", '<p className="rounded rounded-t-sm rounded-full rounded-none rounded-[var(--r)] rounded-(--r)" />'), []);
  assert.equal(errors("a.tsx", '<p className="md:rounded-2xl p-4" />').length, 1);
  assert.equal(errors("a.tsx", '<p className="rounded-[13px]" />').length, 1);
  assert.equal(errors("a.tsx", "<p style={{ borderRadius: 12 }} />").length, 1);
  assert.equal(errors("a.css", "a { border-radius: 4px 12px; }").length, 1);
  assert.deepEqual(errors("a.css", "a { border-radius: 50%; }\nb { border-radius: 0.25rem; }"), []);
});

test("project tokens override the framework scale", () => {
  const tokens = readTokens(["@theme { --radius-2xl: 4px; --radius-card: 20px; --shadow-md: 0 1px 2px rgb(0 0 0 / 0.1); }"]);
  assert.deepEqual(errors("a.tsx", '<p className="rounded-2xl shadow-md" />', design, tokens), []);
  assert.equal(errors("a.tsx", '<p className="rounded-card" />', design, tokens).length, 1);
  assert.equal(errors("a.tsx", '<p className="rounded-nope" />', design, tokens).length, 1);
});

test("only approved shadows pass, and rings are not depth", () => {
  assert.equal(errors("a.tsx", '<p className="shadow-lg" />').length, 1);
  assert.equal(errors("a.tsx", '<p className="shadow-[0_20px_60px_var(--x)]" />').length, 1);
  assert.equal(errors("a.css", "a { box-shadow: 0 9px 9px var(--x); }").length, 1);
  assert.deepEqual(errors("a.css", "a { box-shadow: 0 0 0 3px var(--focus); }"), []);
  assert.deepEqual(errors("a.css", "a { box-shadow: inset 4px 0 0 var(--accent); }"), []);
  assert.equal(errors("a.css", "a { box-shadow: inset 0 2px 6px var(--x); }").length, 1);
  assert.deepEqual(errors("a.tsx", '<p className="shadow-none" />'), []);
});

test("a declaration across lines is read whole, and later line numbers hold", () => {
  const css = "a {\n  box-shadow:\n    0 9px 9px var(--x),\n    0 1px 1px var(--y);\n}\nb { color: #ff0000; }";
  const found = scan("a.css", css);
  assert.deepEqual(found.map((f) => [f.type, f.line]), [["shadow", 2], ["color", 6]]);
  assert.equal(found[0].value, "0 9px 9px var(--x), 0 1px 1px var(--y)");
});

test("prose about rounded shadows is not a class", () => {
  assert.deepEqual(errors("a.tsx", "<p>A rounded shape with a shadow behind it.</p>"), []);
});

test("undeclared fonts are errors, fallbacks and variables are not", () => {
  assert.equal(errors("a.css", 'a { font-family: "Inter", sans-serif; }').length, 1);
  assert.deepEqual(errors("a.css", 'a { font-family: "Be Vietnam Pro", Arial, sans-serif; }\nb { font-family: var(--f); }\nc { font-family: system-ui; }'), []);
  assert.equal(errors("a.tsx", 'import { Playfair_Display } from "next/font/google";').length, 1);
  assert.equal(errors("a.html", '<link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400">').length, 1);
});

test("fonts are found in the shorthand and in font packages", () => {
  assert.equal(errors("a.css", 'a { font: 700 1rem/1.5 "Inter", sans-serif; }').length, 1);
  assert.equal(errors("a.tsx", 'import "@fontsource-variable/phudu";').length, 1);
  assert.deepEqual(errors("a.tsx", 'import "@fontsource/be-vietnam-pro/400.css";'), []);
  assert.deepEqual(errors("a.css", 'a { font-family: "Be Vietnam Pro Variable"; }\nb { font: 400 1rem var(--body); }'), []);
});

test("contrast matches WCAG", () => {
  assert.equal(contrast("#000", "#ffffff").toFixed(0), "21");
  assert.equal(contrast("#767676", "#ffffff") >= 4.5, true);
  assert.equal(contrast("#777777", "#ffffff") >= 4.5, false);
});

test("language support reads unicode ranges", () => {
  const latin = "unicode-range: U+0000-00FF, U+0131;";
  assert.deepEqual(missingCharacters(latin, "Aé"), []);
  assert.deepEqual(missingCharacters(latin, "ế"), ["ế"]);
  assert.deepEqual(missingCharacters(`${latin} unicode-range: U+1EA0-1EF9;`, "ế"), []);
});

test("units convert", () => {
  assert.deepEqual([toPx("0.5rem"), toPx("8px"), toPx("full"), toPx("50%"), toPx("9999px"), toPx("auto")], [8, 8, 9999, 9999, 9999, null]);
});

test("structure warnings: length, crowded files, feature boundaries", () => {
  assert.equal(structure("a.tsx", "x\n".repeat(300)).length, 1);
  const big = (n) => `function ${n}() {\n${"  a;\n".repeat(70)}}\n`;
  assert.match(structure("a.tsx", big("One") + big("Two"))[0].message, /One, Two/);
  const d = { featureRoot: "src/features" };
  assert.equal(structure("src/features/cart/a.ts", 'import x from "../orders/api/get";', d).length, 1);
  assert.equal(structure("src/features/cart/a.ts", 'import x from "@/features/orders/api/get";', d).length, 1);
  assert.equal(structure("src/features/cart/a.ts", 'import x from "../orders"; import y from "./api/get";', d).length, 0);
});

test("Vietnamese names are found with and without accents", () => {
  for (const n of ["gio-hang", "GioHang", "gioHangItem", "giohang", "trang_chu", "ChiTietSanPham", "giỏ-hàng", "Đơn"]) assert.ok(notEnglish(n), n);
  for (const n of ["cart", "ProductCard", "phone-frame", "[slug]", "thanks", "the-chat", "useDanger", "nha-khoa.config", "on-accent"]) assert.ok(!notEnglish(n), n);
});

test("names are read from code, not from text the user sees", () => {
  const names = (file, text) => namesIn(file, text).map((n) => n.name).filter(notEnglish);
  assert.deepEqual(names("a.tsx", 'export function GioHang() {\n  const donHang = [];\n  return <a id="gio-hang" className="san-pham p-4" href="/gio-hang">Giỏ hàng</a>;\n}'), ["GioHang", "donHang", "san-pham"]);
  assert.deepEqual(names("a.css", '.gio-hang { --mau-sac: red; background: url(./san-pham.jpg); }\n.a::before { content: "xem.sản-phẩm"; }'), ["mau-sac", "gio-hang"]);
  assert.deepEqual(names("a.tsx", 'const title = "Giỏ hàng"; // const gioHang = 1'), []);
  assert.deepEqual(names("a.tsx", "/* craft-ignore */\nconst gioHang = 1;"), []);
});

test("a design file without its block, or with a missing list, is refused", () => {
  assert.throws(() => readDesign("# Design"), /json craft/);
  assert.throws(() => readDesign('```json craft\n{"languages":["vi"]}\n```'), /tokenFiles/);
});

test("command line: exit codes and changed-file scope", (t) => {
  const root = mkdtempSync(join(tmpdir(), "craft-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = (...a) => spawnSync(process.execPath, [SCRIPT, "--root", root, "--offline", ...a], { encoding: "utf8" });
  const git = (...a) => execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@t", ...a], { stdio: "ignore" });
  mkdirSync(join(root, "src"));
  writeFileSync(join(root, "src/old.css"), "a { color: #ff0000; }\n");
  writeFileSync(join(root, "src/tokens.css"), ":root { --ink: #111111; }");
  assert.equal(run("--all").status, 2, "no DESIGN.md");
  assert.equal(run("--inventory").status, 0, "inventory needs no DESIGN.md");
  writeFileSync(join(root, "DESIGN.md"), "```json craft\n" + JSON.stringify({ ...design, tokenFiles: ["src/tokens.css"], contrast: [{ fg: "#111111", bg: "#ffffff" }] }) + "\n```\n");
  assert.equal(run().status, 2, "no git repository");
  git("init", "-q"); git("add", "."); git("commit", "-qm", "x");
  assert.equal(run().status, 2, "nothing changed is not a pass");
  writeFileSync(join(root, "src/new.css"), "a { color: var(--ink); }");
  const clean = run();
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.doesNotMatch(clean.stdout, /old\.css/);
  const all = run("--all");
  assert.equal(all.status, 1);
  assert.match(all.stdout, /old\.css:1/);
  assert.equal(run("src/none.css").status, 2);
  writeFileSync(join(root, "src/old.css"), "a { color: #ff0000; }\nb { color: #00ff00; }\n");
  mkdirSync(join(root, ".design-preview"));
  writeFileSync(join(root, ".design-preview/a.html"), '<p style="color: #0000ff">x</p>');
  const edited = run();
  assert.equal(edited.status, 1);
  assert.match(edited.stdout, /#00ff00/);
  assert.doesNotMatch(edited.stdout, /design-preview/, "the preview is not production code");
  writeFileSync(join(root, "src/old.css"), "a { color: #ff0000; }\nb { color: var(--ink); }\n");
  assert.equal(run().status, 0, "old drift is not blamed on the edit");
  mkdirSync(join(root, "src/gio-hang"));
  writeFileSync(join(root, "src/gio-hang/list.css"), "a { color: var(--ink); }");
  writeFileSync(join(root, "src/gio-hang/item.css"), "a { color: var(--ink); }");
  const named = run();
  assert.equal(named.status, 1);
  assert.equal(named.stdout.match(/folder name "gio-hang"/g).length, 1, "a folder is reported once");
  git("add", "."); git("commit", "-qm", "y");
  writeFileSync(join(root, "src/gio-hang/total.css"), "a { color: var(--ink); }");
  assert.equal(run().status, 0, "a folder the project already had is left alone");
});
