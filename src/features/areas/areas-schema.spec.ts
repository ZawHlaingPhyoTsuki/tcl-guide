import { describe, expect, it } from "vitest";

import { areaIdsSchema } from "./areas-schema";

describe("areaIdsSchema", () => {
  it("deduplicates ids", () => {
    expect(areaIdsSchema.parse(["a", "b", "a"])).toEqual(["a", "b"]);
  });

  it("rejects empty and blank input", () => {
    expect(() => areaIdsSchema.parse([])).toThrow();
    expect(() => areaIdsSchema.parse(["   "])).toThrow();
  });
});
