import type { ReactNode } from "react";
import { WhiteSymbol } from "@/components/brand/logo";

/** Dark title band for editorial pages. */
export function PageIntro({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="on-dark relative overflow-hidden bg-ink">
      <WhiteSymbol sizes="900px" className="absolute -right-[10%] top-1/2 w-[58rem] max-w-none -translate-y-1/2 opacity-[0.07]" />
      <div className="container-site relative py-14 md:py-24">
        <h1 className="display max-w-4xl text-[2.5rem] md:text-6xl">{title}</h1>
        {children && <div className="mt-6 max-w-xl text-lg text-soft">{children}</div>}
      </div>
    </section>
  );
}
