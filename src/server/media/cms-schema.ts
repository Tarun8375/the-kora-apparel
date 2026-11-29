import { z } from "zod";

// Unknown fields or legacy embedded delivery URLs make a destructive scan inconclusive.
const plainText = z.string().max(10000).refine(value => !/(?:https?:|\/\/|<|cloudinary\.com|kora\/media\/)/i.test(value));
const id = z.string().cuid();
const linkTarget = z.string().max(500).refine(value => /^\/(?!\/)[A-Za-z0-9/_-]*$/.test(value) || /^https:\/\/[^\s]+$/i.test(value), "Use an internal path or an HTTPS URL");
const navigationItem: z.ZodType<{ label: string; href: string; visible: boolean; children: unknown[] }> = z.lazy(() => z.object({
  label: z.string().trim().min(1).max(80), href: linkTarget, visible: z.boolean(), children: z.array(navigationItem).max(12),
}).strict());
const block = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), data: z.object({ text: plainText }).strict() }).strict(),
  z.object({ type: z.literal("image"), data: z.object({ mediaId: id, caption: plainText.optional() }).strict() }).strict(),
  z.object({ type: z.literal("hero"), data: z.object({ mediaId: id, mobileMediaId: id.optional(), heading: plainText.optional(), description: plainText.optional(), ctaLabel: plainText.optional(), ctaHref: linkTarget.optional(), visible: z.boolean().optional() }).strict() }).strict(),
  z.object({ type: z.literal("gallery"), data: z.object({ mediaIds: z.array(id).max(100) }).strict() }).strict(),
  z.object({ type: z.literal("size-chart"), data: z.object({ mediaId: id }).strict() }).strict(),
  z.object({ type: z.literal("featured-products"), data: z.object({ productIds: z.array(id).max(12), heading: plainText.optional(), visible: z.boolean() }).strict() }).strict(),
  z.object({ type: z.literal("featured-collection"), data: z.object({ collectionId: id, heading: plainText.optional(), ctaLabel: plainText.optional(), ctaHref: linkTarget.optional(), visible: z.boolean() }).strict() }).strict(),
  z.object({ type: z.literal("navigation"), data: z.object({ desktop: z.array(navigationItem).max(20), mobile: z.array(navigationItem).max(20) }).strict() }).strict(),
  z.object({ type: z.literal("footer"), data: z.object({ columns: z.array(z.object({ heading: plainText, links: z.array(navigationItem).max(12), visible: z.boolean() }).strict()).max(6), social: z.array(z.object({ label: plainText, href: z.string().url().refine(value => /^https:\/\//.test(value)) }).strict()).max(12), contact: z.object({ email: z.string().email().optional(), phone: z.string().max(40).optional(), address: plainText.optional() }).strict(), newsletterVisible: z.boolean(), copyright: plainText.optional(), legalLinks: z.array(navigationItem).max(12) }).strict() }).strict(),
  z.object({ type: z.literal("campaign"), data: z.object({ name: plainText, campaignSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), mediaId: id, mobileMediaId: id.optional(), heading: plainText.optional(), description: plainText.optional(), ctaLabel: plainText.optional(), ctaHref: linkTarget.optional(), productIds: z.array(id).max(50), collectionIds: z.array(id).max(50), startAt: z.string().datetime().nullable(), endAt: z.string().datetime().nullable(), placement: z.enum(["NONE", "HOMEPAGE"]), visible: z.boolean() }).strict() }).strict(),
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
    } else if (block.type === "campaign") {
      refs.push({ mediaId: block.data.mediaId, field: path + "mediaId" });
      if (block.data.mobileMediaId) refs.push({ mediaId: block.data.mobileMediaId, field: path + "mobileMediaId" });
    } else if (block.type !== "text" && block.type !== "navigation" && block.type !== "footer" && block.type !== "featured-products" && block.type !== "featured-collection") {
      refs.push({ mediaId: block.data.mediaId, field: path + "mediaId" });
      if (block.type === "hero" && block.data.mobileMediaId) refs.push({ mediaId: block.data.mobileMediaId, field: path + "mobileMediaId" });
    }
  });
  return refs;
}
