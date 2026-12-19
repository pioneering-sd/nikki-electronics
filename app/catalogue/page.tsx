import { FileList } from "@/components/content/file-list";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { getCatalogues } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Catalogues",
  description: "Download Diode catalogues as PDF files. No form and no sign-up.",
  path: "/catalogue",
});

export const revalidate = 3600;

export default async function CataloguePage() {
  const files = await getCatalogues();
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "Catalogues", href: "/catalogue" }]} />
      <h1 className="display pt-4 text-[2.5rem] md:pt-8 md:text-6xl">Catalogues</h1>
      <p className="mt-5 max-w-xl text-lg text-soft">PDF files to download, print or pass on. No sign-up needed.</p>
      <div className="mt-10 max-w-3xl">
        {files.length > 0 ? <FileList files={files} /> : (
          <div className="rounded-md border border-dashed border-gold-deep bg-white p-6 md:p-10">
            <p className="heading text-xl">No catalogue has been published yet.</p>
            <p className="mt-2 text-soft">Every part is on the site with its specifications. If you need a list as a file, ask us for one.</p>
            <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/products" variant="ink">Shop all products</ButtonLink><ButtonLink href="/contact" variant="outline">Contact us</ButtonLink></div>
          </div>
        )}
      </div>
    </div>
  );
}
