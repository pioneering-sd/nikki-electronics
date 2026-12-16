import { NewsletterForm } from "@/components/forms/newsletter-form";

export function Newsletter() {
  return (
    <section aria-labelledby="newsletter-title" className="container-site grid items-end gap-x-14 gap-y-7 py-14 md:py-20 lg:grid-cols-2">
      <div>
        <h2 id="newsletter-title" className="heading text-2xl md:text-[1.75rem]">New parts, by email</h2>
        <p className="mt-2 text-soft">New sockets, sizes and restocks. Nothing else.</p>
      </div>
      <NewsletterForm />
    </section>
  );
}
