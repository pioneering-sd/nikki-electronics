import type { ReactNode } from "react";

/** Marks copy that is waiting on a fact from the client. Remove before launch. */
export function ClientNote({ children }: { children: ReactNode }) {
  return (
    <span className="label inline-block rounded-sm border border-dashed border-gold-deep px-2 py-1 text-fg">
      To confirm: {children}
    </span>
  );
}
