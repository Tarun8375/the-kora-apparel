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
      <Link href={"/admin/analytics" as never} aria-current={pathname === "/admin/analytics" ? "page" : undefined}>Analytics</Link>
      {sections.map((section, index) => <div key={section.title}>
        {index > 0 && <div className="admin-nav-label">{section.title}</div>}
        {section.title === "Store management" && <Link href="/admin/media" aria-current={pathname === "/admin/media" ? "page" : undefined}>Media library</Link>}
        {section.groups.map(group => group.items.length ? <details className="admin-nav-group" key={group.name} open={group.name === "Products" && (pathname === "/admin/colours" || pathname === "/admin/sizes" || pathname === "/admin/products") ? true : undefined}>
          <summary>{group.name}</summary><ul>{group.items.map(item => <li key={item}>{group.name === "Storefront" && item === "Homepage" ? <Link href={"/admin/homepage" as never}>Homepage</Link> : group.name === "Storefront" && item === "Announcement Bar" ? <Link href={"/admin/announcements" as never}>Announcement Bar</Link> : group.name === "Storefront" && item === "Navigation" ? <Link href={"/admin/navigation" as never}>Navigation</Link> : group.name === "Storefront" && item === "Footer" ? <Link href={"/admin/footer" as never}>Footer</Link> : group.name === "Orders" && item === "All Orders" ? <Link href="/admin/orders">All Orders</Link> : group.name === "Shipping" && item === "Shipments" ? <Link href={"/admin/shipments" as never}>Shipments</Link> : group.name === "Marketing" && item === "Discounts" ? <Link href={"/admin/coupons" as never}>Discounts</Link> : group.name === "Shipping" && item === "Shipping Rules" ? <Link href={"/admin/commerce" as never}>Commerce settings</Link> : group.name === "Products" && item === "All Products" ? <Link href="/admin/products">All Products</Link> : group.name === "Products" && item === "Colours" ? <Link href="/admin/colours">Colours</Link> : group.name === "Products" && item === "Sizes" ? <Link href="/admin/sizes">Sizes</Link> : group.name === "Products" && item === "Categories" ? <Link href={"/admin/categories" as never}>Categories</Link> : group.name === "Products" && item === "Collections" ? <Link href={"/admin/collections" as never}>Collections</Link> : group.name === "Products" && item === "Attributes" ? <Link href={"/admin/attributes" as never}>Attributes</Link> : <>{item} <small>Unavailable</small></>}</li>)}</ul>
        </details> : <span className="admin-nav-unavailable" key={group.name}>{group.name}<small>Unavailable</small></span>)}
      </div>)}
    </nav>
  </aside>;
}

