"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { title: "Workspace", groups: [
    { name: "Orders", items: ["All Orders", "Returns & Exchanges", "Abandoned Checkouts"] },
    { name: "Products", items: ["All Products", "Categories", "Collections", "Colours", "Sizes", "Attributes"] },
    { name: "Inventory", items: ["Stock Overview", "Stock Movements", "Suppliers", "Purchase Orders"] },
    { name: "Customers", items: ["All Customers", "Customer Segments"] },
  ] },
  { title: "Store management", groups: [
    { name: "Storefront", items: ["Homepage", "Announcement Bar", "Size Chart", "Navigation", "Pages", "Footer"] },
    { name: "Marketing", items: ["Campaigns", "Discounts", "Newsletter"] },
    { name: "Shipping", items: ["Shipments", "Tracking", "Shipping Rules"] },
  ] },
  { title: "Business", groups: [
    { name: "Finance", items: ["Invoices", "Expenses", "Settlements"] },
    { name: "Analytics", items: [] }, { name: "Reviews", items: [] }, { name: "Support", items: [] },
    { name: "Settings", items: ["General", "Integrations", "Email", "Security", "Profile"] },
  ] },
];

export function AdminSidebar() {
  const [open, setOpen] = useState(true);
  const pathname = usePathname();
  return <aside className="admin-sidebar">
    <div className="admin-sidebar-top"><strong>KORA / ADMIN</strong><button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="admin-navigation">{open ? "Hide menu" : "Show menu"}</button></div>
    <nav id="admin-navigation" aria-label="Admin" hidden={!open}>
      <span className="admin-nav-label">Workspace</span>
      <Link href="/admin" aria-current={pathname === "/admin" ? "page" : undefined}>Overview</Link>
      {sections.map((section, index) => <div key={section.title}>
        {index > 0 && <div className="admin-nav-label">{section.title}</div>}
        {section.title === "Store management" && <Link href="/admin/media" aria-current={pathname === "/admin/media" ? "page" : undefined}>Media library</Link>}
        {section.groups.map(group => group.items.length ? <details className="admin-nav-group" key={group.name} open={group.name === "Products" && (pathname === "/admin/colours" || pathname === "/admin/sizes") ? true : undefined}>
          <summary>{group.name}</summary><ul>{group.items.map(item => <li key={item}>{group.name === "Products" && item === "Colours" ? <Link href="/admin/colours" aria-current={pathname === "/admin/colours" ? "page" : undefined}>Colours</Link> : group.name === "Products" && item === "Sizes" ? <Link href="/admin/sizes" aria-current={pathname === "/admin/sizes" ? "page" : undefined}>Sizes</Link> : <>{item} <small>Unavailable</small></>}</li>)}</ul>
        </details> : <span className="admin-nav-unavailable" key={group.name}>{group.name}<small>Unavailable</small></span>)}
      </div>)}
    </nav>
  </aside>;
}
