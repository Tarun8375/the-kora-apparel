import { z } from "zod";

// Unknown fields or legacy embedded delivery URLs make a destructive scan inconclusive.
const plainText = z.string().max(10000).refine(value => !/(?:https?:|\/\/|<|cloudinary\.com|kora\/media\/)/i.test(value));
const id = z.string().cuid();
const block = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), data: z.object({ text: plainText }).strict() }).strict(),
  z.object({ type: z.literal("image"), data: z.object({ mediaId: id, caption: plainText.optional() }).strict() }).strict(),
  z.object({ type: z.literal("hero"), data: z.object({ mediaId: id, mobileMediaId: id.optional(), heading: plainText.optional() }).strict() }).strict(),
  z.object({ type: z.literal("gallery"), data: z.object({ mediaIds: z.array(id).max(100) }).strict() }).strict(),
  z.object({ type: z.literal("size-chart"), data: z.object({ mediaId: id }).strict() }).strict(),
]);
export const pageContent = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(160),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  blocks: z.array(block).max(250),
}).strict();

export const storedPage = pageContent.extend({
  _id: z.object({ toHexString: z.function() }).loose(),
  revision: z.number().int().positive(), __v: z.number().optional(),
  createdAt: z.date().optional(), updatedAt: z.date().optional(), publishedAt: z.date().nullish(),
  mediaOperation: z.string().optional(),
}).strict();

// Announcement messages have text and navigation links, with no media-bearing fields.
const message = z.object({
  _id: z.unknown().optional(), text: plainText,
  href: z.string().regex(/^\/(?!\/)[a-zA-Z0-9/_-]*$/).optional(),
  enabled: z.boolean().optional(), startAt: z.date().nullish(), endAt: z.date().nullish(), position: z.number(),
}).strict();
export const storedAnnouncement = z.object({
  _id: z.unknown(), __v: z.number().optional(), singleton: z.literal("announcement-bar"),
  status: z.enum(["DRAFT", "PUBLISHED"]), rotating: z.boolean(), messages: z.array(message),
  revision: z.number(), createdAt: z.date().optional(), updatedAt: z.date().optional(), publishedAt: z.date().nullish(),
}).strict();

export function pageReferences(blocks: z.infer<typeof pageContent>["blocks"]) {
  const refs: { mediaId: string; field: string }[] = [];
  blocks.forEach((block, index) => {
    const path = `blocks[${index}].data.`;
    if (block.type === "gallery") {
      block.data.mediaIds.forEach((mediaId, n) => refs.push({ mediaId, field: `${path}mediaIds[${n}]` }));
    } else if (block.type !== "text") {
      refs.push({ mediaId: block.data.mediaId, field: path + "mediaId" });
      if (block.type === "hero" && block.data.mobileMediaId) refs.push({ mediaId: block.data.mobileMediaId, field: path + "mobileMediaId" });
    }
  });
  return refs;
}
