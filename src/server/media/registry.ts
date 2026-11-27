import "server-only";
import type { Prisma } from "@prisma/client";
import { Types } from "mongoose";
import { prisma } from "@/lib/prisma";
import { connectMongo } from "@/lib/mongodb";
import { pageContent, pageReferences, storedAnnouncement, storedPage } from "./cms-schema";

export type Tx = Prisma.TransactionClient;
export class LifecycleConflict extends Error {}
export function coordinated<T>(operation: (tx: Tx) => Promise<T>) {
  return prisma.$transaction(async tx => {
    // Serializes CMS reservation, reconciliation and lifecycle state transitions across processes.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(892473601)`;
    return operation(tx);
  }, { maxWait: 8000, timeout: 60000 });
}
async function db() {
  const connection = (await connectMongo()).connection.db;
  if (!connection) throw new Error("CMS connection unavailable");
  return connection;
}

export async function reconcileReferences(tx: Tx) {
  const mongo = await db();
  const read = { readPreference: "primary" as const, readConcern: { level: "majority" as const } };
  const known = new Set(["cms_pages", "announcement_bars", "cms_media_edits"]);
  for (const collection of await mongo.listCollections({}, { nameOnly: true }).toArray()) {
    if (!known.has(collection.name) && !collection.name.startsWith("system.")) throw new LifecycleConflict("An unclassified MongoDB collection requires review.");
  }
  const existing = await tx.mediaReference.findMany({ where: { source: "MONGODB", entityType: "CmsPage" } });
  const key = (r: { entityId: string; field: string; mediaId: string }) => JSON.stringify([r.entityId, r.field, r.mediaId]);
  const stale = new Map(existing.map(r => [key(r), r]));
  const added: Prisma.MediaReferenceCreateManyInput[] = [];
  for await (const document of mongo.collection("cms_pages").find({}, read)) {
    const parsed = storedPage.safeParse(document);
    if (!parsed.success) throw new LifecycleConflict("An unsupported CMS page requires reference review.");
    for (const ref of pageReferences(parsed.data.blocks)) {
      const row = { ...ref, source: "MONGODB", entityType: "CmsPage", entityId: document._id.toHexString(), status: "ACTIVE" };
      if (!stale.delete(key(row))) added.push(row);
    }
  }
  for await (const document of mongo.collection("announcement_bars").find({}, read)) {
    if (!storedAnnouncement.safeParse(document).success) throw new LifecycleConflict("An announcement requires reference review.");
  }
  if (added.length) await tx.mediaReference.createMany({ data: added });
  for (const { source, entityType, entityId, field, mediaId } of stale.values()) {
    await tx.mediaReference.delete({ where: { source_entityType_entityId_field_mediaId: { source, entityType, entityId, field, mediaId } } });
  }
}

const durable = { writeConcern: { w: "majority" as const } };
// The edit body stays in MongoDB. Staging alone cannot change published or draft content.
export async function queueCmsPage(pageId: string, expectedRevision: number, input: unknown) {
  if (!/^[0-9a-f]{24}$/.test(pageId) || !Number.isSafeInteger(expectedRevision) || expectedRevision < 0) throw new Error("Invalid page revision");
  const content = pageContent.parse(input);
  const mongo = await db();
  const { insertedId } = await mongo.collection("cms_media_edits").insertOne({ pageId, expectedRevision, content }, durable);
  const editId = insertedId.toHexString();
  return coordinated(async tx => {
    const refs = pageReferences(content.blocks);
    if (refs.length) await tx.mediaReference.createMany({ data: refs.map(r => ({ ...r, source: "MONGODB", entityType: "CmsRevision", entityId: editId, status: "RESERVED" })) });
    return tx.backgroundJob.create({ data: { type: "MEDIA_CMS", deduplicationKey: "cms-edit/" + editId, payload: { editId } }, select: { id: true } });
  });
}

export async function applyCmsEdit(tx: Tx, editId: string) {
  const mongo = await db();
  const edit = await mongo.collection("cms_media_edits").findOne({ _id: new Types.ObjectId(editId) }, { readPreference: "primary", readConcern: { level: "majority" } });
  if (!edit) throw new Error("Missing staged CMS edit");
  const content = pageContent.parse(edit.content);
  const pages = mongo.collection("cms_pages");
  const id = new Types.ObjectId(edit.pageId);
  const revision = Number(edit.expectedRevision) + 1;
  const now = new Date();
  const fields = { ...content, mediaOperation: editId, revision, updatedAt: now, publishedAt: content.status === "PUBLISHED" ? now : null };
  const existing = await pages.findOne({ _id: id }, { readConcern: { level: "majority" }, readPreference: "primary" });
  if (existing?.mediaOperation !== editId) {
    if (!existing && revision === 1) await pages.insertOne({ _id: id, ...fields, createdAt: now }, durable);
    else if (existing?.revision === revision - 1) {
      const result = await pages.updateOne({ _id: id, revision: revision - 1 }, { $set: fields }, durable);
      if (!result.matchedCount) throw new Error("CMS revision changed");
    } else {
      // Monotonic CAS makes the obsolete edit impossible to apply, including after an ambiguous write.
      if (!existing || existing.revision < revision) throw new Error("Missing prior CMS revision");
      await tx.mediaReference.deleteMany({ where: { source: "MONGODB", entityType: "CmsRevision", entityId: editId } });
      return "SUPERSEDED";
    }
  }
  await reconcileReferences(tx);
  await tx.mediaReference.deleteMany({ where: { source: "MONGODB", entityType: "CmsRevision", entityId: editId } });
  return "APPLIED";
}
