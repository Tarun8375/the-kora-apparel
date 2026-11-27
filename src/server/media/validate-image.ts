import sharp from "sharp";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const allowedFormats = new Set(["jpeg", "png", "webp"]);

/** Decode the bytes, not the filename or client-provided MIME type. */
export async function validateImage(bytes: Buffer) {
  if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) throw new Error("Image must be between 1 byte and 10 MiB");
  try {
    const pipeline = sharp(bytes, { failOn: "error", limitInputPixels: 40_000_000, animated: false });
    const metadata = await pipeline.metadata();
    if (!metadata.format || !allowedFormats.has(metadata.format) || !metadata.width || !metadata.height || (metadata.pages ?? 1) > 1) throw new Error("Unsupported image");
    // Force decoding to detect corrupt payloads that have a valid header.
    await pipeline.clone().resize({ width: 1, height: 1, fit: "inside" }).raw().toBuffer();
    return { format: metadata.format, width: metadata.width, height: metadata.height, bytes: bytes.length };
  } catch {
    throw new Error("Invalid or unsupported image. Use a valid JPEG, PNG or WebP image.");
  }
}
