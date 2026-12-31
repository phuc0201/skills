import assert from "node:assert/strict";
import { test } from "node:test";
import { judgePalette, ramp, toHex, toOklch } from "./palette.mjs";

const sound = { bg: "#ffffff", surface: "#f3f6f4", text: "#1b211e", muted: "#56605b", accent: "#2f6b4f", "on-accent": "#ffffff" };

test("OKLCH conversion matches known values and returns", () => {
  const red = toOklch("#ff0000");
  assert.deepEqual([red.l.toFixed(3), red.c.toFixed(3), red.h.toFixed(1)], ["0.628", "0.258", "29.2"]);
  for (const hex of ["#2f6b4f", "#ffffff", "#000000", "#c81e4a"]) assert.equal(toHex(toOklch(hex)), hex);
});

test("a ramp goes from pale to dark in one hue", () => {
  const steps = Object.values(ramp("#2f6b4f")).map(toOklch);
  steps.slice(1).forEach((s, i) => assert.ok(s.l < steps[i].l));
  assert.ok(steps.every((s) => Math.abs(s.h - toOklch("#2f6b4f").h) < 8));
});

test("a sound palette raises nothing", () => {
  const { fails, looks, pairs } = judgePalette(sound);
  assert.deepEqual([fails, looks], [[], []]);
  assert.ok(pairs.some((p) => p.use === "text on accent" && p.min === 4.5));
});

test("faults are named", () => {
  assert.match(judgePalette({ ...sound, muted: "#aab0ad" }).fails.join(), /muted text on bg/);
  assert.match(judgePalette({ ...sound, "on-accent": "#7fae97" }).fails.join(), /text on accent/);
  assert.match(judgePalette({ ...sound, bg: "#fbf3e4", muted: "#4a5a6e" }).looks.join(), /different hues/);
  assert.match(judgePalette({ ...sound, accent: "#b3261e", danger: "#c62828" }).looks.join(), /close in hue to danger/);
});
