import type { Product } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { ProductVisual } from "./product-visual";

export function ProductFeatures({ product }: { product: Product }) {
  return (
    <section aria-label="In detail" className="on-dark bg-ink">
      <div className="container-site divide-y divide-line">
        {product.features.map((feature, index) => (
          <div key={feature.title} className="grid items-center gap-x-16 gap-y-8 py-14 md:py-24 lg:grid-cols-12">
            <div className={cn("lg:col-span-5", index % 2 === 1 && "lg:order-2")}>
              <h2 className="display text-[1.875rem] md:text-[2.75rem]">{feature.title}</h2>
              <p className="mt-5 max-w-md text-lg text-soft">{feature.body}</p>
            </div>
            <div className={cn("reveal relative overflow-hidden rounded-md lg:col-span-7", feature.image ? "aspect-[3/2]" : "aspect-[16/9] border border-line", index % 2 === 1 && "lg:order-1")}>
              <ProductVisual image={feature.image ? { ...feature.image, fit: "cover" } : null} category={product.category} categoryName={product.categoryName} sizes="(min-width: 1024px) 760px, 100vw" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
