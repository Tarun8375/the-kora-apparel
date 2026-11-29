import Link from "next/link";
import Image from "next/image";

export function formatPrice(paise: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);
}

export function ProductCard({ product }: { product: { slug: string; title: string; regularPricePaise: number; salePricePaise: number | null; media?: { media: { url: string; altText: string | null } }[] } }) {
  return <article className="product-card"><Link href={{ pathname: "/products/[slug]", query: { slug: product.slug } }}>
    <div className="product-card-image">{product.media?.[0] ? <Image src={product.media[0].media.url} alt={product.media[0].media.altText ?? product.title} fill sizes="(max-width: 700px) 50vw, (max-width: 1000px) 33vw, 25vw" unoptimized /> : <span>Image unavailable</span>}</div>
    <div className="product-card-copy"><p className="product-card-kicker">Published collection</p><h2>{product.title}</h2><p>{formatPrice(product.salePricePaise ?? product.regularPricePaise)}{product.salePricePaise !== null && <del>{formatPrice(product.regularPricePaise)}</del>}</p></div>
  </Link></article>;
}
