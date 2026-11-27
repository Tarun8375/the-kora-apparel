"use client";

import { useCallback, useEffect, useState } from "react";

type Colour = { id: string; name: string; hex: string; status: "ACTIVE" | "ARCHIVED"; _count: { productColors: number } };
export function ColourLibrary() {
  const [items, setItems] = useState<Colour[]>([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [hex, setHex] = useState("");
  const [editing, setEditing] = useState<Colour | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const load = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch("/api/admin/colours?" + new URLSearchParams({ search }), { cache: "no-store", signal });
    if (!response.ok) throw new Error("Unable to load colours.");
    const data = await response.json() as { items: Colour[] };
    setItems(data.items); setLoaded(true);
  }, [search]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/admin/colours?" + new URLSearchParams({ search }), { cache: "no-store", signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json() as Promise<{ items: Colour[] }>; })
      .then(data => { setItems(data.items); setLoaded(true); })
      .catch(() => { if (!controller.signal.aborted) { setLoaded(true); setMessage("Unable to load colours."); } });
    return () => controller.abort();
  }, [search]);
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/colours", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, hex, ...(editing ? { id: editing.id, status: editing.status } : {}) }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to save colour.");
      setName(""); setHex(""); setEditing(null); setMessage("Colour saved."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save colour."); } finally { setBusy(false); }
  }
  async function toggle(item: Colour) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/colours", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, name: item.name, hex: item.hex, status: item.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE" }) });
      if (!response.ok) throw new Error("Unable to update colour.");
      setMessage("Colour updated."); await load();
    } catch { setMessage("Unable to update colour."); } finally { setBusy(false); }
  }
  const validHex = /^#[0-9a-f]{6}$/i.test(hex);
  return <div className="media-library">
    <form className="media-form" onSubmit={save}>
      <h2>{editing ? "Edit colour" : "Add colour"}</h2>
      <label htmlFor="colour-name">Name</label><input id="colour-name" value={name} required maxLength={48} onChange={event => setName(event.target.value)} />
      <label htmlFor="colour-hex">HEX value</label><input id="colour-hex" value={hex} required pattern="#[0-9a-fA-F]{6}" placeholder="#000000" onChange={event => setHex(event.target.value)} />
      {validHex && <label className="colour-preview">Adjust colour <input aria-label="Adjust colour" type="color" value={hex} onChange={event => setHex(event.target.value)} />{hex.toUpperCase()}</label>}
      <button disabled={busy}>{editing ? "Save changes" : "Add colour"}</button>
      {editing && <button type="button" onClick={() => { setEditing(null); setName(""); setHex(""); }}>Cancel</button>}
    </form>
    <p role="status" aria-live="polite">{message}</p>
    <label htmlFor="colour-search">Search colours</label><input id="colour-search" value={search} maxLength={100} onChange={event => setSearch(event.target.value)} />
    {!loaded ? <p>Loading colours…</p> : items.length === 0 ? <p>No colours found.</p> : <ul className="colour-list">{items.map(item => <li key={item.id}>
      <span className="colour-preview"><span aria-hidden="true" style={{ backgroundColor: item.hex }} />{item.name} · {item.hex}</span>
      <span>{item.status === "ACTIVE" ? "Active" : "Archived"} · {item._count.productColors} products</span>
      <button type="button" disabled={busy} onClick={() => { setEditing(item); setName(item.name); setHex(item.hex); }}>Edit</button>
      <button type="button" disabled={busy} onClick={() => void toggle(item)}>{item.status === "ACTIVE" ? "Archive" : "Restore"}</button>
    </li>)}</ul>}
  </div>;
}
