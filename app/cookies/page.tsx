import { CookieSettingsButton } from "@/components/consent/consent-banner";
import { LegalPage } from "@/components/layout/legal-page";
import { buttonClass } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description: "The cookies and browser storage this site uses, what each one is for and how to change your choice.",
  path: "/cookies",
});

const items = [
  { group: "Necessary", rows: [
    ["diode-consent", "Cookie", "Your answer to the cookie question", "180 days"],
    ["diode-geo", "Cookie", "Your country code, so we can offer your currency. Not your address or location", "30 days"],
    ["diode.country, diode.country-suggestion", "Browser storage", "The country you chose, and whether you closed our suggestion", "Until you clear it"],
    ["diode.cart, diode.note, diode.discount", "Browser storage", "Your cart, order note and discount code", "Until you clear it"],
    ["diode.wishlist, diode.compare, diode.viewed, diode.searches", "Browser storage", "Saved parts, recently viewed parts and recent searches. They stay on this device", "Until you clear it"],
  ] },
  { group: "Analytics", rows: [["_ga, _ga_*", "Cookie", "Google Analytics, to count visits", "Up to 2 years"]] },
  { group: "Marketing", rows: [["_fbp", "Cookie", "Meta Pixel, to measure our ads", "90 days"]] },
];

export default function Page() {
  return (
    <LegalPage title="Cookie Policy" path="/cookies" summary="What we store in your browser, and why." final sections={[
      { title: "Your choice", body: ["Analytics and marketing tools load only after you agree to them, and only if we have set them up. If you say no, the shop works the same. Use Cookie settings at the bottom of any page to change your mind."] },
      { title: "Videos", body: ["Videos from YouTube load only after you press play, from youtube-nocookie.com. YouTube may then store data of its own."] },
    ]}>
      <CookieSettingsButton className={buttonClass({ variant: "ink" }, "mt-7")} />
      {items.map(({ group, rows }) => (
        <section key={group} className="mt-11">
          <h2 className="heading text-xl md:text-2xl">{group}</h2>
          <ul className="mt-4 border-t border-line-strong">
            {rows.map(([name, kind, purpose, time]) => (
              <li key={name} className="border-b border-line py-4"><p className="font-mono text-sm break-words">{name}</p><p className="mt-1.5">{purpose}.</p><p className="mt-0.5 text-[0.9375rem] text-soft">{kind}. {time}.</p></li>
            ))}
          </ul>
        </section>
      ))}
    </LegalPage>
  );
}
