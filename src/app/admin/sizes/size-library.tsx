"use client";
import { useCallback, useEffect, useState } from "react";

type Size = { id: string; label: string; sortOrder: number; status: "ACTIVE" | "ARCHIVED"; _count: { variants: number } };
export function SizeLibrary() {
  const [items, setItems] = useState<Size[]>([]);
  const [search, setSearch] = useState("");
  const [label, setLabel] = useState("");
  const [order, setOrder] = useState("0");
  const [editing, setEditing] = useState<Size | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const load = useCallback(async () => {
    const response = await fetch("/api/admin/sizes?" + new URLSearchParams({ search }), { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load sizes.");
    const data = await response.json() as { items: Size[] };
    setItems(data.items); setLoaded(true);
  }, [search]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/admin/sizes?" + new URLSearchParams({ search }), { cache: "no-store", signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json() as Promise<{ items: Size[] }>; })
      .then(data => { setItems(data.items); setLoaded(true); })
      .catch(() => { if (!controller.signal.aborted) { setLoaded(true); setMessage("Unable to load sizes."); } });
    return () => controller.abort();
  }, [search]);
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/sizes", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label, sortOrder: Number(order), ...(editing ? { id: editing.id, status: editing.status } : {}) }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to save size.");
      setLabel(""); setOrder("0"); setEditing(null); setMessage("Size saved."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save size."); } finally { setBusy(false); }
  }
  async function toggle(item: Size) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/sizes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, label: item.label, sortOrder: item.sortOrder, status: item.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE" }) });
      if (!response.ok) throw new Error();
      setMessage("Size updated."); await load();
    } catch { setMessage("Unable to update size."); } finally { setBusy(false); }
  }
  return <div className="media-library">
    <form className="media-form" onSubmit={save}>
      <h2>{editing ? "Edit size" : "Add size"}</h2>
      <label htmlFor="size-label">Name</label><input id="size-label" value={label} required maxLength={48} onChange={event => setLabel(event.target.value)} />
      <label htmlFor="size-order">Display order</label><input id="size-order" type="number" min="0" max="1000000" step="1" required value={order} onChange={event => setOrder(event.target.value)} />
      <button disabled={busy}>{editing ? "Save changes" : "Add size"}</button>
      {editing && <button type="button" onClick={() => { setEditing(null); setLabel(""); setOrder("0"); }}>Cancel</button>}
    </form>
    <p role="status" aria-live="polite">{message}</p>
    <label htmlFor="size-search">Search sizes</label><input id="size-search" value={search} maxLength={100} onChange={event => setSearch(event.target.value)} />
    {!loaded ? <p>Loading sizes…</p> : items.length === 0 ? <p>No sizes found.</p> : <ul className="colour-list">{items.map(item => <li key={item.id}>
      <span>{item.label} · Order {item.sortOrder}</span><span>{item.status === "ACTIVE" ? "Active" : "Archived"} · {item._count.variants} variants</span>
      <button type="button" disabled={busy} onClick={() => { setEditing(item); setLabel(item.label); setOrder(String(item.sortOrder)); }}>Edit</button>
      <button type="button" disabled={busy} onClick={() => void toggle(item)}>{item.status === "ACTIVE" ? "Archive" : "Restore"}</button>
    </li>)}</ul>}
  </div>;
}
