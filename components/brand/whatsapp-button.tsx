"use client";

import { siteConfig } from "@/config/site";
import { buttonClass } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { WhatsAppIcon } from "./social-icons";

interface WhatsAppButtonProps {
  message: string;
  label?: string;
  size?: "md" | "lg";
  className?: string;
}

/** Opens a WhatsApp chat once a number is set in config/site.ts. */
export function WhatsAppButton({ message, label = "Enquire on WhatsApp", size = "lg", className }: WhatsAppButtonProps) {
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
    <button type="button" className={style} onClick={() => toast("WhatsApp enquiries: available soon")}>
      {content}
    </button>
  );
}
