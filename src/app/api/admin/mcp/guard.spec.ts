import { describe, expect, it } from "vitest";
import { isAdminMcpSubject } from "./guard";

describe("isAdminMcpSubject", () => {
  it("accepts the configured admin email", () => {
    expect(isAdminMcpSubject({ sub: "user-1" }, "admin@example.com", "admin@example.com")).toBe(
      true,
    );
    expect(isAdminMcpSubject({ sub: "user-1" }, "ADMIN@EXAMPLE.COM", "admin@example.com")).toBe(
      true,
    );
  });

  it("rejects valid token for non-admin email", () => {
    expect(isAdminMcpSubject({ sub: "user-2" }, "other@example.com", "admin@example.com")).toBe(
      false,
    );
  });

  it("rejects missing subject or email", () => {
    expect(isAdminMcpSubject({}, "admin@example.com", "admin@example.com")).toBe(false);
    expect(isAdminMcpSubject({ sub: "user-1" }, null, "admin@example.com")).toBe(false);
  });
});
