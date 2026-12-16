import Link from "next/link";
import { JsonLd } from "@/components/seo-json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";

export interface Crumb {
  name: string;
  href: string;
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const trail = [{ name: "Home", href: "/" }, ...crumbs];
  return (
    <nav aria-label="Breadcrumb" className="py-5">
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <ol className="flex items-center gap-2 overflow-hidden text-sm text-soft">
        {trail.map((crumb, index) => {
          const last = index === trail.length - 1;
          return (
            <li key={crumb.href} className={last ? "min-w-0 truncate text-fg" : "shrink-0"}>
              {last ? (
                <span aria-current="page">{crumb.name}</span>
              ) : (
                <>
                  <Link href={crumb.href} className="transition-colors hover:text-fg">{crumb.name}</Link>
                  <span aria-hidden className="ml-2 text-line-strong">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
