import Link from "next/link";
import { siteConfig } from "@/config/site";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "./social-icons";

interface WhatsAppButtonProps {
  message: string;
  label?: string;
  /** Used while there is no number, when the button opens the contact page. */
  fallbackLabel?: string;
  size?: "md" | "lg";
  className?: string;
}

/** Opens a WhatsApp chat once a number is set in config/site.ts, and the contact page until then. */
export function WhatsAppButton({ message, label = "Enquire on WhatsApp", fallbackLabel = "Ask us a question", size = "lg", className }: WhatsAppButtonProps) {
  const number = siteConfig.contact.whatsapp as string;
  const content = (
    <>
      <WhatsAppIcon className="size-4.5" />
      {label}
    </>
  );
  const style = buttonClass({ variant: "outline", size }, className);
  return number ? (
    <a href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className={style}>
      {content}
    </a>
  ) : (
    <Link href="/contact" className={style}>{fallbackLabel}</Link>
  );
}
