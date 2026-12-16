import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isPastLastPage } from "./cdc-http.mjs";

describe("isPastLastPage", () => {
  it("treats 404 and 403 from a listing page as the end of the listing", () => {
    assert.equal(isPastLastPage(new Error("https://x/index_9.html -> HTTP 404")), true);
    assert.equal(isPastLastPage(new Error("https://x/index_9.html -> HTTP 403")), true);
  });

  it("does not hide other failures", () => {
    assert.equal(isPastLastPage(new Error("https://x/index_9.html -> HTTP 500")), false);
    assert.equal(isPastLastPage(new Error("https://x/index_9.html -> HTTP 4030")), false);
    assert.equal(isPastLastPage(new Error("fetch failed")), false);
  });
});
