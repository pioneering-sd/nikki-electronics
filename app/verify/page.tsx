import { VerifyForm } from "@/components/forms/verify-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { isLive } from "@/lib/data/live";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Genuine product check",
  description: "Type the code from your Diode pack to see whether it is on our list.",
  path: "/verify",
});

export default function VerifyPage() {
  return (
    <div className="container-site pb-24">
      <Breadcrumbs crumbs={[{ name: "Genuine check", href: "/verify" }]} />
      <div className="grid gap-x-14 gap-y-12 pt-4 md:pt-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="display text-[2.5rem] md:text-5xl">Is your part genuine?</h1>
          <p className="mt-5 max-w-md text-lg text-soft">Type the code from the label on the pack. Dashes and spaces do not matter.</p>
          <VerifyForm />
          {!isLive && <p className="label mt-6 text-soft">Sample data. Try DEMO-0000-0001.</p>}
        </div>
        <section className="lg:col-span-5 lg:col-start-8 lg:pt-3">
          <h2 className="heading text-xl">What the answers mean</h2>
          <dl className="mt-4 border-t border-line-strong">
            {[
              ["Genuine", "The code is on our list and this is the first time anyone checked it."],
              ["Checked before", "The code is on our list, but someone has checked it already. That is fine if it was you. If not, it may have been copied."],
              ["Not found", "The code is not on our list. Look for a typing mistake first, then contact us with a photo of the pack."],
            ].map(([term, body]) => <div key={term} className="border-b border-line py-4"><dt className="font-medium">{term}</dt><dd className="mt-1 text-soft">{body}</dd></div>)}
          </dl>
        </section>
      </div>
    </div>
  );
}
