"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Sticky header. The announcement bar (2.25rem) scrolls away under the negative
 * top offset, and `data-compact` shrinks the rest. The two thresholds stop the
 * height change from toggling itself.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact((current) => (current ? window.scrollY > 40 : window.scrollY > 160));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header data-compact={compact || undefined} className="on-dark group/header sticky -top-9 z-40 border-b border-line bg-ink">
      {children}
    </header>
  );
}
