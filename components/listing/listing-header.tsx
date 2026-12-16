import Link from "next/link";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";

interface ListingHeaderProps {
  title: string;
  description: string;
  crumbs: Crumb[];
  links?: { name: string; slug: string }[];
}

export function ListingHeader({ title, description, crumbs, links = [] }: ListingHeaderProps) {
  return (
    <div className="container-site">
      <Breadcrumbs crumbs={crumbs} />
      <div className="pb-8 pt-3 md:pb-12 md:pt-6">
        <h1 className="display text-[2.25rem] md:text-5xl lg:text-[3.5rem]">{title}</h1>
        <p className="mt-4 max-w-xl text-lg text-soft">{description}</p>
        {links.length > 0 && (
          <ul className="-mx-4 mt-7 flex gap-2 overflow-x-auto px-4 scrollbar-none md:mx-0 md:flex-wrap md:px-0">
            {links.map((link) => (
              <li key={link.slug} className="shrink-0">
                <Link href={`/collections/${link.slug}`} className="inline-flex h-11 items-center rounded-md border border-line-strong px-4 text-[0.9375rem] transition-colors hover:border-ink hover:bg-ink hover:text-white">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
