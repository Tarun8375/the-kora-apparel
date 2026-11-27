/** Move one existing item to the position of another without mutating the input. */
export function moveMedia(items: readonly { id: string }[], sourceId: string, targetId: string) {
  const copy = [...items];
  const source = copy.findIndex(item => item.id === sourceId);
  const target = copy.findIndex(item => item.id === targetId);
  if (source < 0 || target < 0 || source === target) return null;
  const [item] = copy.splice(source, 1);
  copy.splice(target, 0, item);
  return copy;
}

import type { Prisma } from "@prisma/client";

/** Transaction-scoped reorder; the caller must enforce authorization. */
export async function reorderMedia(tx: Prisma.TransactionClient, sourceId: string, targetId: string) {
  await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(1380211521, 1296389185)`;
  const items = await tx.media.findMany({ where: { status: "READY" }, select: { id: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }, { id: "desc" }], take: 10001 });
  if (items.length > 10000) return "too_many" as const;
  const ordered = moveMedia(items, sourceId, targetId);
  if (!ordered) return "not_found" as const;
  for (const [index, value] of ordered.entries()) await tx.media.update({ where: { id: value.id }, data: { sortOrder: index + 1 } });
  return "ok" as const;
}
