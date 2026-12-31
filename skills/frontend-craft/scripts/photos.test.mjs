import assert from "node:assert/strict";
import { test } from "node:test";
import { commonsQuery, fromCommons, fromOpenverse, shapeOf, slug } from "./photos.mjs";

const page = (license, index = 1) => ({ index, title: "File:Bowl.jpg", imageinfo: [{ url: "u", thumburl: "t", descriptionurl: "d", width: 3000, height: 2000, extmetadata: { LicenseShortName: { value: license }, Artist: { value: '<a href="x">Lan &amp; Co</a>' } } }] });

test("keeps only licences that allow commercial use and editing", () => {
  const kept = (l) => fromCommons({ query: { pages: { 1: page(l) } } }).length;
  for (const l of ["CC0", "CC BY 2.0", "CC BY-SA 4.0", "Public domain"]) assert.equal(kept(l), 1, l);
  for (const l of ["CC BY-NC 2.0", "CC BY-ND 4.0", "Fair use", ""]) assert.equal(kept(l), 0, l);
  assert.equal(fromOpenverse({ results: [{ id: "1", license: "by-nc" }, { id: "2", license: "by", license_version: "2.0" }] }).length, 1);
});

test("credits are plain text and results keep search order", () => {
  const list = fromCommons({ query: { pages: { 9: page("CC0", 2), 3: { ...page("CC0", 1), title: "File:First.png" } } } });
  assert.deepEqual(list.map((p) => p.title), ["First", "Bowl"]);
  assert.equal(list[0].author, "Lan & Co");
});

test("an empty answer is an empty list", () => { assert.deepEqual(fromCommons({}), []); assert.deepEqual(fromOpenverse({}), []); });
test("names and shapes", () => {
  assert.equal(slug("Gốm Bát Tràng, đẹp"), "gom-bat-trang-dep");
  assert.deepEqual([shapeOf(3, 2), shapeOf(2, 3), shapeOf(1, 1)], ["wide", "tall", "square"]);
});

test("military photos are left out unless asked for", () => {
  assert.match(commonsQuery("dentist child"), /^dentist child -army -navy .* filetype:bitmap$/);
  assert.equal(commonsQuery("navy ship"), "navy ship filetype:bitmap");
});
