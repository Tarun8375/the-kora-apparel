import Link from "next/link";
import { listPublishedProducts } from "@/server/catalog/public-products";
import { ProductCard } from "@/components/storefront/product-card";
import Image from "next/image";
import { activeHomepageCampaigns, publishedHome } from "@/server/cms/home";
import { prisma } from "@/lib/prisma";
type HomeBlock = NonNullable<Awaited<ReturnType<typeof publishedHome>>>["blocks"][number];
type HeroBlock = Extract<HomeBlock, { type: "hero" }>;

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const [{ items }, cms, campaigns] = await Promise.all([listPublishedProducts("", 1), publishedHome(), activeHomepageCampaigns()]);
  const hero = cms?.blocks.find((block): block is HeroBlock => block.type === "hero" && block.data.visible !== false);
  const heroMedia = hero && await prisma.media.findUnique({ where: { id: hero.data.mediaId }, select: { url: true, altText: true } });
  const text = cms?.blocks.filter(block => block.type === "text").map(block => block.data.text) ?? [];
  return <main><section className="home-intro">{heroMedia ? <Image src={heroMedia.url} alt={heroMedia.altText ?? ""} fill priority sizes="100vw" unoptimized className="home-intro-image" /> : process.env.NODE_ENV === "development" && <Image src="/development/streetwear-hero.png" alt="" fill priority sizes="100vw" className="home-intro-image" />}<div className="home-intro-content"><p className="eyebrow">KORA APPAREL</p><h1>{hero?.data.heading ?? "Explore the collection."}</h1>{hero?.data.description && <p>{hero.data.description}</p>}{hero?.data.ctaLabel && hero.data.ctaHref ? <Link href={hero.data.ctaHref as never} className="primary-link">{hero.data.ctaLabel}</Link> : <Link href="/shop" className="primary-link">Shop all products</Link>}</div></section>
    {campaigns.map(campaign=><section className="home-products" key={campaign.campaignSlug}><h2>{campaign.heading||campaign.name}</h2>{campaign.description&&<p>{campaign.description}</p>}{campaign.ctaLabel&&campaign.ctaHref&&<Link href={campaign.ctaHref as never}>{campaign.ctaLabel}</Link>}</section>)}
    {text.map((value,index)=><section className="home-products" key={index}><p>{value}</p></section>)}
    <section className="home-products"><div className="home-products-heading"><h2>Latest products</h2><Link href="/shop">View all</Link></div>
      {items.length ? <div className="product-grid">{items.slice(0, 4).map(product => <ProductCard key={product.slug} product={product} />)}</div> : <p>No products are available yet.</p>}
    </section>
  </main>;
}
