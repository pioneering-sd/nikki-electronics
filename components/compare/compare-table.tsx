import Link from "next/link";
import type { ReactNode } from "react";
import { Price } from "@/components/currency/price";
import { ProductVisual } from "@/components/product/product-visual";
import type { Product } from "@/lib/data/types";
import { MAX_COMPARE } from "@/lib/limits";
import { cn } from "@/lib/utils";
import { RemoveFromCompare } from "./remove-button";

interface Row {
  label: string;
  /** Compared to decide whether the row differs. */
  values: string[];
  cells?: ReactNode[];
}

const MISSING = "Not stated";

function rowsFor(products: Product[]): Row[] {
  const labels = [...new Set(products.flatMap(({ specs }) => specs.map(({ label }) => label)))];
  const row = (label: string, of: (product: Product) => string): Row => ({ label, values: products.map((product) => of(product) || MISSING) });
  return [
    {
      label: "Price", values: products.map(({ price }) => String(price.usd)),
      cells: products.map((product) => <Price key={product.id} price={product.price} from={product.hasPriceRange} className="font-medium" />),
    },
    row("Availability", ({ inStock }) => (inStock ? "In stock" : "Out of stock")),
    row("Brand", ({ brand }) => brand),
    row("Category", ({ categoryName }) => categoryName),
    row("Sizes", ({ sizes }) => sizes.join(", ")),
    row("Adapters", ({ adapters }) => adapters.join(", ")),
    ...labels.map((label) => row(label, ({ specs }) => specs.filter((spec) => spec.label === label).map(({ value }) => value).join(", "))),
    row("Warranty", ({ warranty }) => warranty),
  ].filter(({ label, values }, index, all) => values.some((value) => value !== MISSING) && all.findIndex((other) => other.label === label) === index);
}

export function CompareTable({ products }: { products: Product[] }) {
  const slugs = products.map(({ slug }) => slug);
  const cell = "border-b border-l border-line p-3 align-top md:p-4";
  const side = "sticky left-0 z-20 border-b border-line bg-paper p-2 text-left align-top text-sm font-normal text-soft md:p-4 md:text-[0.9375rem]";
  return (
    <>
      <p className="mt-4 text-soft">
        {products.length > 1 ? <><span aria-hidden className="mr-2 inline-block size-3 border border-line-strong bg-gold-light align-[-1px]" />Rows with this color differ.</> : "Add another part to see the differences."}
        {products.length < MAX_COMPARE && <> <Link href="/products" className="link text-fg">Add a part</Link></>}
      </p>
      <div className="relative mt-7 overflow-x-auto" role="region" aria-label="Comparison" tabIndex={0}>
        <table className="w-full table-fixed border-collapse border-r border-t border-line" style={{ minWidth: `${6.5 + products.length * 9}rem` }}>
          <colgroup><col className="w-26 md:w-44" />{slugs.map((slug) => <col key={slug} />)}</colgroup>
          <thead>
            <tr>
              <td className={side}><span className="sr-only">Specification</span></td>
              {products.map((product) => (
                <th key={product.id} scope="col" className="relative border-b border-l border-line bg-white p-0 text-left align-top font-normal">
                  <RemoveFromCompare slug={product.slug} name={product.name} others={slugs.filter((slug) => slug !== product.slug)} />
                  <div className="relative aspect-square max-h-64 w-full overflow-hidden">
                    <ProductVisual image={product.image} category={product.category} categoryName={product.categoryName} sizes="(min-width: 768px) 300px, 50vw" />
                  </div>
                  <Link href={`/products/${product.slug}`} className="block p-3 text-[0.9375rem] font-medium leading-snug hover:underline md:p-4">{product.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowsFor(products).map(({ label, values, cells }) => {
              const differs = new Set(values).size > 1;
              return (
                <tr key={label}>
                  <th scope="row" className={side}>{label}{differs && <span className="sr-only"> (differs)</span>}</th>
                  {values.map((value, index) => (
                    <td key={slugs[index]} className={cn(cell, "text-[0.9375rem] break-words", differs ? "bg-gold-light/35" : "bg-white", value === MISSING && "text-soft")}>{cells?.[index] ?? value}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
