import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("merges conditional Tailwind class names", () => {
    expect(cn("rounded-card", "p-4", false && "hidden", "p-6")).toBe(
      "rounded-card p-6"
    );
  });
});
