import Link from "next/link";

export default function StorefrontLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="storefront-shell"><header className="site-header"><Link href="/" className="wordmark">KORA APPAREL</Link><nav aria-label="Primary"><Link href="/shop">Shop</Link><Link href="/login">Account</Link><Link href="/cart">Bag</Link></nav></header>{children}</div>;
}
