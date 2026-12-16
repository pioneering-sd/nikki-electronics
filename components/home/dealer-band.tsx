import { WhiteSymbol } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export function DealerBand() {
  return (
    <section aria-labelledby="dealer-title" className="on-dark relative overflow-hidden bg-graphite">
      <WhiteSymbol sizes="1100px" className="absolute -right-[12%] top-1/2 w-[68rem] max-w-none -translate-y-1/2 opacity-[0.07]" />
      <div className="container-site relative flex flex-col gap-8 py-16 md:py-24 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h2 id="dealer-title" className="display text-[2.25rem] md:text-[3.25rem]">Stock Diode in your shop.</h2>
          <p className="mt-5 max-w-lg text-lg text-soft">
            Trade pricing for retailers, workshops and distributors. Tell us your market and the categories you sell.
          </p>
        </div>
        <ButtonLink href="/dealers" size="lg" className="self-start lg:self-auto">Become a dealer</ButtonLink>
      </div>
    </section>
  );
}
