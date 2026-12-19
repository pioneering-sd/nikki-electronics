import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo-json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { findGuide, guides } from "@/lib/guides";
import { articleJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

/** The tables link to sizes in the catalogue. */
export const revalidate = 3600;
export const dynamicParams = false;

export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  if (!guide) return {};
  return pageMetadata({ title: guide.title, description: guide.description, path: `/guides/${guide.slug}`, ownImage: true });
}

const day = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  const path = `/guides/${guide.slug}`;
  const { default: Body } = await guide.load();
  return (
    <div className="container-site pb-24">
      <JsonLd data={articleJsonLd({ title: guide.title, description: guide.description, path, updated: guide.updated })} />
      <Breadcrumbs crumbs={[{ name: "Guides", href: "/guides" }, { name: guide.title, href: path }]} />
      <div className="grid gap-x-14 gap-y-14 pt-4 md:pt-8 lg:grid-cols-12">
        <article className="min-w-0 lg:col-span-8">
          <h1 className="display text-[2.5rem] md:text-5xl">{guide.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-soft">{guide.description}</p>
          <p className="label mt-5 text-soft">Updated <time dateTime={guide.updated}>{day.format(new Date(guide.updated))}</time></p>
          <Body />
        </article>
        <nav aria-label="More guides" className="lg:col-span-4">
          <div className="border-t border-line-strong pt-5 lg:sticky lg:top-40">
            <h2 className="heading text-lg">More guides</h2>
            <ul className="mt-2">
              {guides.filter(({ slug }) => slug !== guide.slug).map(({ slug, title }) => <li key={slug}><Link href={`/guides/${slug}`} className="link inline-flex min-h-11 items-center">{title}</Link></li>)}
            </ul>
          </div>
        </nav>
      </div>
    </div>
  );
}
