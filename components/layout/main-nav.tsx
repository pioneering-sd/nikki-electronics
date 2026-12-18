"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type FocusEvent } from "react";
import { mainNav, type NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

const linkClass =
  "relative flex h-full items-center whitespace-nowrap text-[0.8125rem] text-white/85 xl:text-[0.9375rem] transition-colors hover:text-white after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold after:transition-transform";

function NavEntry({ item, active }: { item: NavItem; active: boolean }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const schedule = (next: boolean) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), next ? 60 : 140);
  };
  const close = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };
  const onBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) close();
  };

  if (!item.children) {
    return (
      <li className="h-full">
        <Link href={item.href} aria-current={active ? "page" : undefined} className={cn(linkClass, active && "text-white after:scale-x-100")}>
          {item.label}
        </Link>
      </li>
    );
  }

  return (
    <li
      className="relative flex h-full items-center"
      onPointerEnter={(event) => event.pointerType === "mouse" && schedule(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && schedule(false)}
      onBlur={onBlur}
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      <Link href={item.href} onClick={close} aria-current={active ? "page" : undefined} className={cn(linkClass, (active || open) && "text-white after:scale-x-100")}>
        {item.label}
      </Link>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${item.label} menu`}
        onClick={() => setOpen((current) => !current)}
        className="grid h-9 w-6 place-items-center lg:max-xl:w-5 text-soft hover:text-white"
      >
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div className="absolute -left-5 top-full z-50 w-76 animate-pop-in rounded-b-lg border border-t-0 border-line bg-graphite p-2">
          <ul>
            {item.children.map((child) => (
              <li key={child.href}>
                <Link href={child.href} onClick={close} className="flex items-baseline justify-between gap-4 rounded-md px-3 py-2.5 text-[0.9375rem] transition-colors hover:bg-steel">
                  {child.label}
                  {child.note && <span className="text-right text-[0.8125rem] text-soft">{child.note}</span>}
                </Link>
              </li>
            ))}
            <li className="mt-2 border-t border-line pt-2">
              <Link href={item.href} onClick={close} className="block rounded-md px-3 py-2.5 text-[0.9375rem] text-gold transition-colors hover:bg-steel">
                {item.allLabel}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </li>
  );
}

export function MainNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden border-t border-line lg:block">
      <ul className="container-site flex h-12 items-center justify-between gap-3 transition-[height] group-data-compact/header:h-11 xl:gap-5">
        {mainNav.map((item) => (
          <NavEntry key={item.href} item={item} active={pathname === item.href || (item.children?.some((child) => child.href === pathname) ?? false)} />
        ))}
      </ul>
    </nav>
  );
}
