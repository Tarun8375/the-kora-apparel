"use client";
import { useEffect, useState } from "react";
export function CartCount() { const [count, setCount] = useState<number | null>(null); useEffect(() => { let active = true; void fetch("/api/cart", { cache: "no-store" }).then(async response => response.ok ? response.json() : null).then(data => { if (active && data) setCount(data.items.reduce((total: number, item: { quantity: number }) => total + item.quantity, 0)); }).catch(() => {}); return () => { active = false; }; }, []); return <span aria-live="polite">Bag{count === null ? "" : ` (${count})`}</span>; }
