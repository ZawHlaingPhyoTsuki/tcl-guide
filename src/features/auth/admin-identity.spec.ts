import { describe, expect, it } from "vitest";

import { isAdminEmail } from "./admin-identity";

describe("isAdminEmail", () => {
  it("matches the configured address regardless of casing and surrounding whitespace", () => {
    expect(isAdminEmail(" Admin@Example.com ", "admin@example.com")).toBe(true);
  });

  it("rejects every other address", () => {
    expect(isAdminEmail("other@example.com", "admin@example.com")).toBe(false);
  });
});
