import type { ReactNode } from "react";
import { WhiteSymbol } from "@/components/brand/logo";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid lg:grid-cols-2">
      <div className="px-4 py-12 md:px-10 md:py-20">
        <div className="mx-auto max-w-md">{children}</div>
      </div>
      <div className="on-dark relative hidden min-h-160 overflow-hidden bg-ink lg:block">
        <WhiteSymbol sizes="1000px" className="absolute left-[12%] top-1/2 w-[62rem] max-w-none -translate-y-1/2 opacity-[0.12]" />
      </div>
    </div>
  );
}
