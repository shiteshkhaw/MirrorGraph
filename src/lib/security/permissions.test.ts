import { describe, it, expect, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { resolveRole, hasPermission } from "@/lib/security/permissions";

describe("RBAC permissions", () => {
  it("grants all permissions to owner", () => {
    const perms = [
      "entries:write",
      "entries:delete",
      "account:delete",
      "admin:manage_members",
    ] as const;
    perms.forEach((p) => expect(hasPermission("owner", p)).toBe(true));
  });

  it("denies admin manage_members", () => {
    expect(hasPermission("admin", "admin:manage_members")).toBe(false);
  });

  it("denies member entries:delete", () => {
    expect(hasPermission("member", "entries:delete")).toBe(false);
  });

  it("resolves unknown role to member", () => {
    expect(resolveRole("unknown")).toBe("member");
  });
});
