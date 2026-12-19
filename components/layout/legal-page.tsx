import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { policyNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface LegalSection {
  title: string;
  body: string[];
}

interface LegalPageProps {
  title: string;
  path: string;
  summary: string;
  sections: LegalSection[];
  /** Text we can stand behind as it is, so no placeholder notice. */
  final?: boolean;
  children?: ReactNode;
}

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function LegalPage({ title, path, summary, sections, final = false, children }: LegalPageProps) {
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: title, href: path }]} />
      <div className="grid gap-x-14 gap-y-8 pt-4 md:pt-8 lg:grid-cols-12">
        <nav aria-label="Policies" className="order-2 lg:order-1 lg:col-span-3">
          <ul className="flex flex-wrap gap-x-6 border-t border-line-strong pt-3 lg:sticky lg:top-40 lg:block">
            {policyNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={link.href === path ? "page" : undefined} className={cn("inline-flex min-h-10 items-center text-soft transition-colors hover:text-fg", link.href === path && "font-medium text-fg")}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="order-1 max-w-2xl lg:order-2 lg:col-span-8">
          <h1 className="display text-[2.5rem] md:text-5xl">{title}</h1>
          <p className="mt-5 text-lg text-soft">{summary}</p>
          {!final && (
            <p className="mt-6 rounded-md border border-dashed border-gold-deep px-4 py-3 text-[0.9375rem]">
              Placeholder text for layout review. The final policy needs to come from the client or their lawyer.
            </p>
          )}
          {children}
          {sections.map((section) => (
            <section key={section.title} id={anchor(section.title)} className="mt-11">
              <h2 className="heading text-xl md:text-2xl">{section.title}</h2>
              {section.body.map((paragraph) => <p key={paragraph} className="mt-4 text-[1.0625rem] leading-relaxed">{paragraph}</p>)}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
