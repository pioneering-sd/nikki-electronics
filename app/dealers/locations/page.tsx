import { DealerList } from "@/components/dealers/dealer-list";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { getDealers } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Dealer locations",
  description: "Shops, workshops and distributors that carry Diode parts, by region and country.",
  path: "/dealers/locations",
});

export const revalidate = 3600;

export default async function DealerLocationsPage() {
  const dealers = await getDealers();
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "Dealers", href: "/dealers" }, { name: "Locations", href: "/dealers/locations" }]} />
      <h1 className="display pt-4 text-[2.5rem] md:pt-8 md:text-6xl">Dealer locations</h1>
      <p className="mt-5 max-w-xl text-lg text-soft">Find a shop, workshop or distributor near you.</p>
      {dealers.length > 0 ? <DealerList dealers={dealers} /> : (
        <div className="mt-9 rounded-md border border-dashed border-gold-deep bg-white p-6 md:p-10">
          <p className="heading text-xl">The dealer list is being prepared.</p>
          <p className="mt-2 text-soft">Until then, ask us who carries our parts in your area.</p>
          <ButtonLink href="/contact" variant="ink" className="mt-6">Contact us</ButtonLink>
        </div>
      )}
      <section className="on-dark mt-16 flex flex-wrap items-center justify-between gap-6 rounded-md bg-ink p-7 md:p-10">
        <h2 className="heading text-2xl">Want to be on this list?</h2>
        <ButtonLink href="/dealers" size="lg">Become a dealer</ButtonLink>
      </section>
    </div>
  );
}
