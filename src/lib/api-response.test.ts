import { describe, expect, it } from "vitest";
import { parsePagination } from "@/lib/api-response";

describe("parsePagination", () => {
  it("clamps invalid values to safe defaults", () => {
    expect(parsePagination(new URLSearchParams())).toEqual({
      limit: 30,
      offset: 0,
    });
    expect(
      parsePagination(new URLSearchParams("limit=999&offset=-5"))
    ).toEqual({
      limit: 30,
      offset: 0,
    });
    expect(
      parsePagination(new URLSearchParams("limit=20&offset=40"))
    ).toEqual({
      limit: 20,
      offset: 40,
    });
  });
});
