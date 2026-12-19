import { LegalPage } from "@/components/layout/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Accessibility",
  description: "How we build this site so that everyone can use it, what we know is missing and how to tell us about a problem.",
  path: "/accessibility",
});

export default function Page() {
  return (
    <LegalPage title="Accessibility" path="/accessibility" summary="Everyone should be able to find the right part and order it." final sections={[
      { title: "What we aim for", body: ["We use the Web Content Accessibility Guidelines (WCAG) 2.2, level AA, as our target. The site has not been audited by an outside party, so we do not claim that it meets every point."] },
      { title: "What is in place", body: [
        "Every page works with a keyboard, with a visible outline on the item in use and links to skip to the content. Text is checked for contrast against its background.",
        "The home page slides can be paused, and they stay still if your device asks for less motion. Videos never start by themselves.",
      ] },
      { title: "What we know is missing", body: ["Some supplier photos contain text that is not fully repeated in their description. The specification table on each product page is the complete source."] },
      { title: "Tell us about a problem", body: ["Write to us through the contact page. Say which page it was, what you were trying to do and which browser or assistive technology you use."] },
    ]} />
  );
}
