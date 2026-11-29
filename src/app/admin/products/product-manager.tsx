"use client";

import { useCallback, useEffect, useState } from "react";

type Product = { id: string; title: string; slug: string; status: string; regularPricePaise: number };
export function ProductManager() {
  const [items, setItems] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const response = await fetch("/api/admin/products?" + new URLSearchParams({ search, page: String(page) }), { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load products.");
    const data = await response.json() as { items: Product[]; total: number };
    setItems(data.items); setTotal(data.total);
  }, [search, page]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/admin/products?" + new URLSearchParams({ search, page: String(page) }), { cache: "no-store", signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json() as Promise<{ items: Product[]; total: number }>; })
      .then(data => { setItems(data.items); setTotal(data.total); })
      .catch(() => { if (!controller.signal.aborted) setMessage("Unable to load products."); });
    return () => controller.abort();
  }, [search, page]);
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const price = (key: string) => { const text = String(fields.get(key) ?? "").trim(); return text ? Math.round(Number(text) * 100) : null; };
    const gsm = String(fields.get("gsm") ?? "").trim();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        title: fields.get("title"), slug: fields.get("slug"), description: fields.get("description"),
        regularPricePaise: price("regularPrice"), salePricePaise: price("salePrice"),
        fabric: fields.get("fabric"), fit: fields.get("fit"), care: fields.get("care"), gsm: gsm ? Number(gsm) : null,
      }) });
      const body = await response.json() as { error?: string; id?: string };
      if (!response.ok) throw new Error(body.error || "Unable to create product.");
      if (body.id) window.location.assign(`/admin/products/${body.id}`);
      else { form.reset(); setMessage("Draft product created."); await load(); }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to create product."); }
    finally { setBusy(false); }
  }
  return <div className="media-library">
    <form className="media-form" onSubmit={create}>
      <h2>Create draft</h2>
      <label htmlFor="product-title">Product name</label><input id="product-title" name="title" required maxLength={160} />
      <label htmlFor="product-slug">Slug</label><input id="product-slug" name="slug" required maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" />
      <label htmlFor="product-description">Description</label><textarea id="product-description" name="description" maxLength={20000} />
      <label htmlFor="product-regular">Regular price (INR)</label><input id="product-regular" name="regularPrice" type="number" min="0.01" max="1000000" step="0.01" required />
      <label htmlFor="product-sale">Sale price (INR)</label><input id="product-sale" name="salePrice" type="number" min="0.01" max="1000000" step="0.01" />
      <label htmlFor="product-fabric">Fabric</label><input id="product-fabric" name="fabric" maxLength={200} />
      <label htmlFor="product-gsm">GSM</label><input id="product-gsm" name="gsm" type="number" min="1" max="10000" step="1" />
      <label htmlFor="product-fit">Fit</label><input id="product-fit" name="fit" maxLength={200} />
      <label htmlFor="product-care">Care</label><textarea id="product-care" name="care" maxLength={5000} />
      <button disabled={busy}>Create draft</button>
    </form>
    <p role="status" aria-live="polite">{message}</p>
    <label htmlFor="product-search">Search products</label><input id="product-search" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} maxLength={100} />
    {items.length ? <ul className="colour-list">{items.map(item => <li key={item.id}><span>{item.title}</span><span>{item.status}</span><span>₹{(item.regularPricePaise / 100).toFixed(2)}</span></li>)}</ul> : <p>No products to show.</p>}
    <div className="media-pagination"><button disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</button><span>Page {page}</span><button disabled={page * 24 >= total} onClick={() => setPage(value => value + 1)}>Next</button></div>
  </div>;
}

