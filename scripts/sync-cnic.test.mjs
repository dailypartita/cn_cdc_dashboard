import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cnicCoverageError, selectPdfTargets } from "./sync-cnic.mjs";

describe("cnicCoverageError", () => {
  const rows = [
    { year: 2026, week: 43, ili_south: 4.5, ili_north: 3 },
    { year: 2026, week: 44, ili_south: 4.8, ili_north: 3.3 },
  ];

  it("passes when the newest listed week is stored", () => {
    assert.equal(cnicCoverageError("2026-W44", rows), null);
  });

  it("reports a listing that is ahead of the stored rows", () => {
    assert.match(cnicCoverageError("2026-W49", rows), /2026-W49.*stop at 2026-W44/);
  });
});

describe("selectPdfTargets", () => {
  const item = (week) => ({ link: { year: 2026, week }, pdfUrl: `https://x/${week}.pdf` });
  const parsed = [10, 11, 12, 44, 45, 46, 47].map(item);

  it("spends the limit on the newest weeks that are not yet stored", () => {
    const rows = [10, 11, 12, 44].map((week) => ({ year: 2026, week, ili_south: 4, ili_north: 3 }));
    const picked = selectPdfTargets(parsed, { rows, pdfLimit: 2 });
    assert.deepEqual(picked.map((p) => p.link.week), [47, 46]);
  });

  it("skips items without a PDF link", () => {
    const picked = selectPdfTargets([{ link: { year: 2026, week: 50 }, pdfUrl: "" }, item(49)], { pdfLimit: 8 });
    assert.deepEqual(picked.map((p) => p.link.week), [49]);
  });
});
