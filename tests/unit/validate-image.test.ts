import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { MAX_IMAGE_BYTES, validateImage } from "../../src/server/media/validate-image";

describe("image validation", () => {
  it("decodes actual image bytes", async () => {
    const image = await sharp({ create: { width: 3, height: 2, channels: 3, background: "#ffffff" } }).png().toBuffer();
    expect(await validateImage(image)).toMatchObject({ format: "png", width: 3, height: 2 });
  });
  it("rejects spoofed and oversized content", async () => {
    await expect(validateImage(Buffer.from("not an image"))).rejects.toThrow();
    await expect(validateImage(Buffer.alloc(MAX_IMAGE_BYTES + 1))).rejects.toThrow();
  });
});
