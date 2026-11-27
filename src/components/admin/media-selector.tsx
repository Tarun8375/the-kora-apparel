"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export type SelectableMedia = { id: string; url: string; altText: string | null; publicId: string };

/** Selection only: the consumer persists the resulting ID in its own workflow. */
export function MediaSelector({ onSelect }: { onSelect: (media: SelectableMedia) => void }) {
  const [items, setItems] = useState<SelectableMedia[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/admin/media?${new URLSearchParams({ page: String(page), search })}`, { cache: "no-store", signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json() as Promise<{ items: SelectableMedia[]; total: number }>; })
      .then(data => { setItems(data.items); setTotal(data.total); setError(""); })
      .catch(() => { if (!controller.signal.aborted) setError("Unable to load media."); });
    return () => controller.abort();
  }, [page, search]);
  return <section aria-label="Select media" className="media-library"><label htmlFor="selector-search">Search media</label><input id="selector-search" value={search} onChange={event => { setPage(1); setSearch(event.target.value); }} /><p role="status">{error || `${total} images`}</p>{items.length === 0 && !error && <p>No images to show.</p>}<ul className="media-grid">{items.map(item => <li key={item.id}><Image src={item.url} alt={item.altText || ""} width={240} height={240} unoptimized className="media-thumbnail" /><span>{item.altText || item.publicId}</span><button type="button" onClick={() => onSelect(item)}>Select image</button></li>)}</ul><div className="media-pagination"><button type="button" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</button><span>Page {page}</span><button type="button" disabled={page * 24 >= total} onClick={() => setPage(value => value + 1)}>Next</button></div></section>;
}
