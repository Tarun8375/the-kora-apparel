import Link from "next/link";
import { CartCount } from "@/components/storefront/cart-count";
import { activeAnnouncements } from "@/server/cms/announcements";
import { publishedPage } from "@/server/cms/home";
import { NewsletterForm } from "@/components/storefront/newsletter-form";

type NavItem = { label: string; href: string; visible: boolean; children: NavItem[] };
function Navigation({ items, label }: { items: NavItem[]; label: string }) { return <nav aria-label={label}>{items.filter(item => item.visible).map(item => <span key={`${item.label}-${item.href}`} className="store-nav-item"><a href={item.href}>{item.label}</a>{item.children.length > 0 && <Navigation items={item.children} label={`${item.label} submenu`} />}</span>)}</nav>; }

export default async function StorefrontLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [announcements, navigation, footer] = await Promise.all([activeAnnouncements().catch(()=>[]), publishedPage("navigation").catch(()=>null), publishedPage("footer").catch(()=>null)]);
  const nav = navigation?.blocks.find(block => block.type === "navigation")?.data;
  const footerData = footer?.blocks.find(block => block.type === "footer")?.data;
  return <div className="storefront-shell">{announcements.map((item,index)=><div key={index} style={{backgroundColor:item.backgroundColor,color:item.textColor}}>{item.href?<a href={item.href}>{item.text}</a>:item.text}</div>)}<header className="site-header"><Link href="/" className="wordmark">KORA APPAREL</Link>{nav ? <Navigation items={nav.desktop as NavItem[]} label="Primary" /> : <nav aria-label="Primary"><Link href="/shop">Shop</Link><Link href="/login">Account</Link><Link href="/cart"><CartCount /></Link></nav>}</header>{children}<footer className="site-footer"><Link href="/" className="footer-wordmark">KORA APPAREL</Link>{footerData ? <><div>{footerData.columns.filter(column=>column.visible).map(column=><section key={column.heading}><h2>{column.heading}</h2><Navigation items={column.links as NavItem[]} label={column.heading} /></section>)}</div>{footerData.contact.email && <a href={`mailto:${footerData.contact.email}`}>{footerData.contact.email}</a>}{footerData.newsletterVisible && <NewsletterForm/>}<Navigation items={footerData.legalLinks as NavItem[]} label="Legal" />{footerData.copyright && <small>{footerData.copyright}</small>}</> : <nav aria-label="Footer"><Link href="/shop">Shop</Link><Link href="/login">Account</Link></nav>}</footer></div>;
}
