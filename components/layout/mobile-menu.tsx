"use client";

import { ChevronRight, Menu, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Dialog, DialogTrigger, SheetContent } from "@/components/ui/dialog";
import { mainNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const groups = mainNav.filter((item) => item.children);
  const pages = mainNav.filter((item) => !item.children);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="-ml-2.5 grid size-11 shrink-0 place-items-center rounded-md lg:hidden" aria-label="Open menu">
        <Menu className="size-6" strokeWidth={1.6} aria-hidden />
      </DialogTrigger>
      <SheetContent side="left" title={siteConfig.companyName} className="on-dark bg-ink">
        <nav aria-label="Mobile" className="px-5 pb-10">
          <Accordion type="single" collapsible>
            {groups.map((item) => (
              <AccordionItem key={item.href} value={item.href} title={item.label}>
                <ul className="-mt-2">
                  {[{ label: "Shop all", href: item.href, note: undefined }, ...(item.children ?? [])].map((child) => (
                    <li key={child.href}>
                      <Link href={child.href} onClick={close} className="flex min-h-11 items-center justify-between gap-4 text-[0.9375rem]">
                        {child.label}
                        {child.note && <span className="text-sm text-soft">{child.note}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </AccordionItem>
            ))}
          </Accordion>
          <ul>
            {[...pages, { label: "Find Your Fit", href: "/fitment" }, { label: "Dealer locations", href: "/dealers/locations" }, { label: "Wishlist", href: "/wishlist" }, { label: "Contact", href: "/contact" }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={close} className="heading flex items-center justify-between border-b border-line py-5 text-[1.0625rem]">
                  {item.label}
                  <ChevronRight className="size-5 text-soft" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/account/login" onClick={close} className="mt-6 flex min-h-11 items-center gap-3 text-soft">
            <User className="size-5" strokeWidth={1.6} aria-hidden /> Log in or create an account
          </Link>
        </nav>
      </SheetContent>
    </Dialog>
  );
}
