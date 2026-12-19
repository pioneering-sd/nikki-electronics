import Link from "next/link";
import { plainAnswer, RichText } from "@/components/content/rich-text";
import { FaqList } from "@/components/faq/faq-list";
import { JsonLd } from "@/components/seo-json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getFaqs } from "@/lib/content";
import { faqGroups } from "@/lib/content/sample";
import { faqJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "FAQ",
  description: "Answers on ordering, delivery, warranty, returns, fitment, installation and dealer accounts.",
  path: "/faq",
});

export const revalidate = 3600;

export default async function FaqPage() {
  const faqs = await getFaqs();
  const names = [...new Set([...faqGroups, ...faqs.map(({ group }) => group)])];
  const groups = names.map((name) => ({
    name,
    items: faqs.filter(({ group }) => group === name).map(({ question, answer }) => ({
      question, text: `${question} ${answer}`.toLowerCase(), answer: <div className="max-w-prose space-y-3 text-soft"><RichText text={answer} /></div>,
    })),
  })).filter(({ items }) => items.length > 0);
  // Answers that still wait on a fact are left out of what search engines read.
  const complete = faqs.flatMap(({ question, answer }) => {
    const text = plainAnswer(answer);
    return text ? [{ question, answer: text }] : [];
  });
  return (
    <div className="container-site pb-24">
      {complete.length > 0 && <JsonLd data={faqJsonLd(complete)} />}
      <Breadcrumbs crumbs={[{ name: "FAQ", href: "/faq" }]} />
      <h1 className="display pt-4 text-[2.5rem] md:pt-8 md:text-5xl">Questions, answered</h1>
      <p className="mt-5 text-lg text-soft">Not here? <Link href="/contact" className="link text-fg">Ask us directly</Link>.</p>
      <FaqList groups={groups} />
    </div>
  );
}
