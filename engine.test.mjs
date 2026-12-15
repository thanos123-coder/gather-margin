import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("A larger gathering protects the photograph", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.equal(r.signatures.length, 1);
  assert.equal(r.summary[0].sheets, 3);
  assert.equal(r.layout[1].firstPage, 8);
  assert.equal(r.layout[1].lastPage, 9);
});

test("A spread at a signature opening needs a blank", () => {
  const input = structuredClone(example);
  input.settings[0].sheets = "2";
  const r = analyze(input);
  assert.equal(r.signatures.length, 2);
  assert.equal(r.layout[1].blankBefore, 1);
  assert.equal(r.layout[1].firstPage, 10);
});

test("An oversized spread is diagnosed without a partial layout", () => {
  const input = structuredClone(example);
  input.sections = [{ section: "Fold", pages: 4, start: "spread" }];
  input.settings[0].sheets = "1";
  assert.equal(analyze(input).summary[0].requiredPages, 5);
  input.sections[0].start = "any";
  assert.equal(analyze(input).summary[0].blanks, 0);
});

test("Measure the sheet cost of an individual rule", () => {
  const input = structuredClone(example);
  input.settings[0].sheets = "1|2";
  input.sections = [{ section: "Fold", pages: 4, start: "spread" }];
  assert.equal(analyze(input).layout[0].savedIfRelaxed, 1);
});

test("Blank page ranges cover both sides of the signature boundary", () => {
  const x = structuredClone(example);
  x.settings[0].sheets = "2";
  const { blankPages, summary } = analyze(x);
  assert.deepEqual(
    blankPages.map((r) => [r.firstPage, r.lastPage]),
    [
      [8, 8],
      [9, 9],
      [15, 16],
    ],
  );
  assert.equal(
    blankPages.reduce((n, r) => n + r.pages, 0),
    summary[0].blanks,
  );
});

test("The outer sheet and both halves of a protected opening appear in the proof", () => {
  const r = analyze(example).sheetProof;
  assert.deepEqual(
    r.map((s) => [s.frontLeft, s.frontRight, s.backLeft, s.backRight]),
    [
      [12, 1, 2, 11],
      [10, 3, 4, 9],
      [8, 5, 6, 7],
    ],
  );
  assert.deepEqual(
    r.map((s) => s.protectedPages),
    ["", "9", "8"],
  );
  assert.equal(r[0].frontRightSection, "Essay");
  assert.equal(r[0].frontLeftSection, "Colophon");
});
test("Page pairs restart at each signature including blanks on either side", () => {
  const x = structuredClone(example);
  x.settings[0].sheets = "2";
  const r = analyze(x).sheetProof;
  assert.deepEqual(
    r.map((s) => [s.signature, s.sheet]),
    [
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
    ],
  );
  assert.equal(r[0].frontLeftSection, "Blank");
  assert.equal(r[2].frontRightSection, "Blank");
  assert.equal(r[2].blankPages, "16 | 9 | 15");
  assert.equal(r[2].backLeftSection, "Harbor photograph");
  const pages = r.flatMap((s) => [s.frontLeft, s.frontRight, s.backLeft, s.backRight]);
  assert.deepEqual(
    pages.sort((a, b) => a - b),
    Array.from({ length: 16 }, (_, i) => i + 1),
  );
});
test("Large signatures expose a bounded sample and impossible spreads emit no proof", () => {
  const x = structuredClone(example);
  x.settings[0].sheets = "1000000";
  const r = analyze(x).sheetProof;
  assert.ok(r.length < 20);
  assert.equal(r.at(-1).sheet, 1000000);
  assert.ok(r.every((s) => s.scope.includes("Sample")));
  x.settings[0].sheets = "1";
  assert.deepEqual(analyze(x).sheetProof, []);
});
test("For each size every page occurs once and each paired face has the same sum", () => {
  for (let size = 1; size <= 20; size++) {
    const x = {
      sections: [{ section: "Text", pages: 4 * size - 1, start: "any" }],
      settings: [{ sheets: String(size) }],
    };
    const pages = new Set();
    for (const r of analyze(x).sheetProof) {
      assert.equal(r.frontLeft + r.frontRight, 4 * size + 1);
      assert.equal(r.backLeft + r.backRight, 4 * size + 1);
      for (const p of [r.frontLeft, r.frontRight, r.backLeft, r.backRight]) pages.add(p);
    }
    assert.equal(pages.size, 4 * size);
  }
});

import { locatePage } from "./engine.mjs";
test("Any interior page in a sampled proof maps to a sheet, face and opposite page", () => {
  const x = { sections: [{ section: "Archive", pages: 7900, start: "any" }], settings: [{ sheets: "2001" }] };
  const r = analyze(x);
  assert.equal(r.pageLookup.length, 4);
  assert.ok(!r.sheetProof.some((s) => s.sheet === 500));
  assert.deepEqual(locatePage(r, 999), {
    page: 999,
    signature: 1,
    sheet: 500,
    position: "frontRight",
    pairedPage: 7006,
    section: "Archive",
    blank: false,
    protected: false,
  });
  assert.equal(locatePage(r, 7006).position, "frontLeft");
  assert.ok(locatePage(r, 8004).blank);
  assert.throws(() => locatePage(r, 8005), /outside/);
});
test("Lookup positions agree with the entire proof across multiple signatures", () => {
  const r = analyze({ ...example, settings: [{ sheets: "2" }] });
  for (const sheet of r.sheetProof)
    for (const position of ["frontLeft", "frontRight", "backLeft", "backRight"]) {
      const q = locatePage(r, sheet[position]);
      assert.deepEqual([q.signature, q.sheet, q.position], [sheet.signature, sheet.sheet, position]);
    }
  assert.equal(locatePage(r, 10).protected, true);
});
