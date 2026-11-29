import { describe, expect, it } from "vitest"; import { csvCell } from "@/server/csv";
describe("CSV export",()=>{it("neutralizes spreadsheet formula prefixes",()=>{expect(csvCell("=cmd()")).toBe("\"'=cmd()\"");expect(csvCell("normal")).toBe("\"normal\"")})});
