import { describe, expect, it } from "vitest";
import { moveMedia } from "../../src/server/media/order";

describe("media ordering", () => {
  it("moves items in either direction without mutating input", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(moveMedia(items, "a", "c")?.map(item => item.id)).toEqual(["b", "c", "a"]);
    expect(moveMedia(items, "c", "a")?.map(item => item.id)).toEqual(["c", "a", "b"]);
    expect(items.map(item => item.id)).toEqual(["a", "b", "c"]);
  });
  it("rejects missing or identical items", () => {
    expect(moveMedia([{ id: "a" }], "a", "b")).toBeNull();
    expect(moveMedia([{ id: "a" }], "a", "a")).toBeNull();
  });
});
