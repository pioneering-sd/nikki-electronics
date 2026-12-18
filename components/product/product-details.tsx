import Link from "next/link";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import type { Product } from "@/lib/data/types";

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="max-w-prose space-y-2.5 text-soft">
      {items.map((item) => (
        <li key={item} className="relative pl-5 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-gold-deep">{item}</li>
      ))}
    </ul>
  );
}

export function ProductDetails({ product }: { product: Product }) {
  const { notes = [] } = product;
  return (
    <section aria-labelledby="specs" className="container-site grid gap-x-16 gap-y-14 py-16 md:py-24 lg:grid-cols-2">
      <div>
        <h2 id="specs" className="heading text-2xl md:text-[1.75rem]">Specifications</h2>
        <table className="mt-6 w-full border-t border-line-strong text-left text-[0.9375rem]">
          <tbody>
            {product.specs.map((spec) => (
              <tr key={spec.label} className="border-b border-line">
                <th scope="row" className="w-2/5 py-3.5 pr-4 align-top font-normal text-soft">{spec.label}</th>
                <td className="py-3.5 align-top font-mono text-sm leading-6">{spec.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <h2 className="heading text-2xl md:text-[1.75rem]">Before you order</h2>
        <Accordion type="multiple" defaultValue={["notes", "box", "fitment"]} className="mt-6 border-t border-line-strong">
          {notes.length > 0 && <AccordionItem value="notes" title="About this part"><Bullets items={notes} /></AccordionItem>}
          {product.inTheBox.length > 0 && <AccordionItem value="box" title="What's in the box"><Bullets items={product.inTheBox} /></AccordionItem>}
          {product.fitment.length > 0 && <AccordionItem value="fitment" title="Fitment"><Bullets items={product.fitment} /></AccordionItem>}
          <AccordionItem value="shipping" title="Shipping and warranty">
            <Bullets items={[
              ...(product.warranty ? [`Warranty: ${product.warranty} from delivery, against manufacturing faults.`] : []),
              "Shipping cost and delivery time depend on your country and are shown at checkout.",
              "Import duty, where it applies, is charged by your local customs office.",
            ]} />
            <p className="mt-4 text-[0.9375rem]">
              <Link href="/shipping" className="link">Shipping policy</Link>
              <Link href="/refunds" className="link ml-5">Refund policy</Link>
            </p>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
