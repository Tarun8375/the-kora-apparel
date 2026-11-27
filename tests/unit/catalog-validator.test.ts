import { describe, expect, it } from "vitest";
import { globalColorSchema, normalizeColorName, roleSchema } from "@/server/validators/catalog";

describe("foundation authorization and global colour rules", () => {
  it("permits exactly USER and ADMIN roles", () => {
    expect(roleSchema.options).toEqual(["USER", "ADMIN"]);
    expect(roleSchema.safeParse("STAFF").success).toBe(false);
  });

  it("requires owner-entered six-digit colour values", () => {
    expect(globalColorSchema.safeParse({ name: "Oxblood", hex: "#C8102E" }).success).toBe(true);
    expect(globalColorSchema.safeParse({ name: "Oxblood", hex: "red" }).success).toBe(false);
    expect(normalizeColorName("  Deep   Red ")).toBe("deep red");
  });
});
