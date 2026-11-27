"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Pagination } from "@/components/admin/primitives";

type Item = { id: string; publicId: string; url: string; altText: string | null; width: number | null; height: number | null };
export function MediaLibrary() {
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [alt, setAlt] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [editing, setEditing] = useState<string | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [dragged, setDragged] = useState<string | null>(null);
  const [loadedQuery, setLoadedQuery] = useState("");
  const queryKey = JSON.stringify([page, search]);
  const refresh = useCallback(async () => {
    const result = await fetch(`/api/admin/media?${new URLSearchParams({ page: String(page), search })}`, { cache: "no-store" });
    if (!result.ok) throw new Error("Unable to load media.");
    const data = await result.json() as { items: Item[]; total: number };
    setItems(data.items); setTotal(data.total);
  }, [page, search]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/admin/media?${new URLSearchParams({ page: String(page), search })}`, { cache: "no-store", signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error("Unable to load media."); return response.json() as Promise<{ items: Item[]; total: number }>; })
      .then(data => { setItems(data.items); setTotal(data.total); setLoadedQuery(queryKey); })
      .catch(() => { if (!controller.signal.aborted) { setItems([]); setTotal(0); setLoadedQuery(queryKey); setStatus("Unable to load media."); } });
    return () => controller.abort();
  }, [page, search, queryKey]);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setStatus("");
    try {
      for (const [index, file] of files.entries()) {
        setStatus(`Uploading ${index + 1} of ${files.length}…`);
        const result = await fetch("/api/admin/media", { method: "POST", headers: { "Content-Type": file.type || "application/octet-stream", "X-Image-Alt": encodeURIComponent(alt) }, body: file });
        if (!result.ok) throw new Error(`Upload ${index + 1} could not be confirmed.`);
      }
      setFiles([]); setStatus("Upload complete."); await refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : "Upload failed."); }
    finally { setBusy(false); }
  }
  async function saveAlt(id: string) {
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/media/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ altText: editAlt }) });
      if (!response.ok) throw new Error("Could not save alt text.");
      setEditing(null); setStatus("Alt text saved."); await refresh();
    } catch { setStatus("Could not save alt text."); } finally { setBusy(false); }
  }
  async function reorder(sourceId: string, targetId: string) {
    if (sourceId === targetId) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/media/reorder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sourceId, targetId }) });
      if (!response.ok) throw new Error();
      await refresh(); setStatus("Media order saved.");
    } catch { setStatus("Could not save media order."); }
    finally { setBusy(false); setDragged(null); }
  }
  return <div className="media-library">
    <form onSubmit={submit} className="media-form">
      <label htmlFor="media-files">Images (JPEG, PNG or WebP; max 10 MiB each)</label>
      <input id="media-files" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => setFiles(Array.from(event.target.files ?? []))} />
      <label htmlFor="media-alt">Alt text for selected images</label>
      <input id="media-alt" value={alt} maxLength={500} onChange={event => setAlt(event.target.value)} />
      <button type="submit" disabled={busy || files.length === 0}>Upload images</button>
    </form>
    <p role="status" aria-live="polite">{status}</p>
    <label htmlFor="media-search">Search media</label>
    <input id="media-search" value={search} onChange={event => { setPage(1); setSearch(event.target.value); }} />
    <div className="media-controls">
      <p>{total} {total === 1 ? "image" : "images"}</p>
      <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>Grid</button>
      <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
    </div>
    {loadedQuery !== queryKey ? <p role="status">Loading images…</p> : items.length === 0 ? <p>{status === "Unable to load media." ? "Refresh the page to try again." : "No images to show."}</p> : <ul className={view === "grid" ? "media-grid" : "media-list"}>{items.map((item, index) =>
      <li key={item.id} draggable={!busy && !search} onDragStart={() => setDragged(item.id)}
        onDragEnd={() => setDragged(null)} onDragOver={event => { if (dragged && !search) event.preventDefault(); }}
        onDrop={event => { event.preventDefault(); if (dragged && !search) void reorder(dragged, item.id); }}>
        <a href={item.url} target="_blank" rel="noreferrer"><Image src={item.url} alt={item.altText || ""} width={240} height={240} unoptimized className="media-thumbnail" /><span>{item.altText || item.publicId}</span></a>
        <span>{item.width && item.height ? `${item.width} × ${item.height}` : "Dimensions unavailable"}</span>
        {editing === item.id ? <div><label htmlFor={`alt-${item.id}`}>Alt text</label><input id={`alt-${item.id}`} value={editAlt} maxLength={500} onChange={event => setEditAlt(event.target.value)} /><button disabled={busy} onClick={() => void saveAlt(item.id)}>Save</button><button onClick={() => setEditing(null)}>Cancel</button></div> : <button onClick={() => { setEditing(item.id); setEditAlt(item.altText || ""); }}>Edit alt text</button>}
        <button onClick={() => { void navigator.clipboard.writeText(item.url).then(() => setStatus("URL copied.")).catch(() => setStatus("Could not copy URL.")); }}>Copy URL</button>
        <div className="media-pagination"><button type="button" disabled={busy || Boolean(search) || index === 0} aria-label={`Move ${item.altText || item.publicId} earlier`} onClick={() => void reorder(item.id, items[index - 1].id)}>Move earlier</button><button type="button" disabled={busy || Boolean(search) || index === items.length - 1} aria-label={`Move ${item.altText || item.publicId} later`} onClick={() => void reorder(item.id, items[index + 1].id)}>Move later</button></div>
      </li>)}</ul>}
    <Pagination page={page} hasNext={page * 24 < total} onPageChange={setPage} />
  </div>;
}
