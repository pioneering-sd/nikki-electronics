import Link from "next/link";
import { Price } from "@/components/currency/price";
import type { ProductSummary } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { ProductVisual } from "./product-visual";

/** Cells share hairlines, like a page in a printed parts catalogue. */
export function ProductGrid({ products, className, eager = 0 }: { products: ProductSummary[]; className?: string; eager?: number }) {
  return (
    <ul className={cn("grid grid-cols-2 pl-px pt-px", className)}>
      {products.map((product, index) => (
        <li key={product.id} className="-ml-px -mt-px">
          <ProductCard product={product} eager={index < eager} />
        </li>
      ))}
    </ul>
  );
}

export function ProductCard({ product, eager = false }: { product: ProductSummary; eager?: boolean }) {
  return (
    <article className="on-light group relative flex h-full flex-col border border-line bg-white transition-colors hover:z-10 hover:border-line-strong">
      <div className="relative aspect-square overflow-hidden">
        <ProductVisual
          image={product.image}
          category={product.category}
          categoryName={product.categoryName}
          sizes="(min-width: 1280px) 340px, (min-width: 768px) 33vw, 50vw"
          eager={eager}
          className="transition-transform duration-250 ease-out group-hover:scale-[1.035]"
        />
        {!product.inStock && (
          <span className="absolute left-3 top-3 rounded-sm bg-white px-2 py-1 text-[0.8125rem] font-medium text-graphite">Out of stock</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3.5 md:p-5">
        <h3 className="line-clamp-3 text-[0.9375rem] font-medium leading-snug md:text-base">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 after:content-['']">{product.name}</Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-soft">{product.keySpecs}</p>
        <Price price={product.price} from={product.hasPriceRange} className="mt-auto pt-4 text-base font-medium md:text-lg" />
      </div>
    </article>
  );
}
