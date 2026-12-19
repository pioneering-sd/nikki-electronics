import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { guides } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Guides",
  description: "Short guides to bulb sockets, wiper lengths, adapters and choosing the right part.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "Guides", href: "/guides" }]} />
      <h1 className="display pt-4 text-[2.5rem] md:pt-8 md:text-6xl">Guides</h1>
      <p className="mt-5 max-w-xl text-lg text-soft">How to read the code, measure the blade and buy the right part once.</p>
      <ul className="mt-10 border-t border-line-strong">
        {guides.map((guide) => (
          <li key={guide.slug} className="relative grid gap-x-10 gap-y-2 border-b border-line py-7 md:grid-cols-12">
            <h2 className="heading text-xl md:col-span-5 md:text-2xl"><Link href={`/guides/${guide.slug}`} className="after:absolute after:inset-0 hover:underline">{guide.title}</Link></h2>
            <p className="text-soft md:col-span-7 md:text-lg">{guide.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
