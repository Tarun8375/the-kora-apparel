import { z } from "zod";

export const roleSchema = z.enum(["USER", "ADMIN"]);
export const globalColorSchema = z.object({
  name: z.string().trim().min(1).max(48),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use a six-digit HEX value such as #C8102E."),
});

export function normalizeColorName(name: string) {
  return name.trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");
}
