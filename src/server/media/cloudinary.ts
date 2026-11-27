import "server-only";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { z } from "zod";
import { validateImage } from "./validate-image";

function client() {
  const settings = z.object({ cloudName: z.string().min(1), apiKey: z.string().min(1), apiSecret: z.string().min(1) }).parse({ cloudName: process.env.CLOUDINARY_CLOUD_NAME, apiKey: process.env.CLOUDINARY_API_KEY, apiSecret: process.env.CLOUDINARY_API_SECRET });
  cloudinary.config({ cloud_name: settings.cloudName, api_key: settings.apiKey, api_secret: settings.apiSecret, secure: true });
  return cloudinary;
}

/** Server only. Callers must enforce ADMIN and verified MFA before invoking. */
export async function uploadImage(bytes: Buffer, publicId?: string): Promise<UploadApiResponse> {
  await validateImage(bytes);
  const provider = client();
  return new Promise((resolve, reject) => {
    const stream = provider.uploader.upload_stream({ resource_type: "image", ...(publicId ? { public_id: publicId } : { folder: "kora/media" }), overwrite: false }, (error, result) => {
      if (error || !result) reject(new Error("Media upload failed"));
      else resolve(result);
    });
    stream.end(bytes);
  });
}

export function responsiveImageUrl(publicId: string, width: number) {
  if (!Number.isInteger(width) || width < 1 || width > 4000) throw new Error("Invalid image width");
  return client().url(publicId, { secure: true, transformation: [{ width, crop: "limit" }, { fetch_format: "auto", quality: "auto" }] });
}
