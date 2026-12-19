"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/brand/social-icons";
import { Button, buttonClass } from "@/components/ui/button";
import { CloseButton, Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/field";

export function ShareButton({ name }: { name: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const onOpenChange = (open: boolean) => {
    setCopied(false);
    if (open) setUrl(window.location.origin + window.location.pathname);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      document.querySelector<HTMLInputElement>("#share-link")?.select();
    }
  };

  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger className="inline-flex min-h-11 items-center gap-2 rounded-md px-2.5 text-[0.9375rem] transition-colors hover:bg-fg/5">
        <Share2 className="size-4.5" aria-hidden /> Share
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-w-md">
        <div className="flex items-center justify-between border-b border-line py-2 pl-5 pr-2.5">
          <DialogTitle className="heading text-lg">Share this part</DialogTitle>
          <CloseButton />
        </div>
        <div className="space-y-3 p-5">
          <label htmlFor="share-link" className="block text-sm text-soft">Link</label>
          <div className="flex gap-2">
            <Input id="share-link" readOnly value={url} onFocus={(event) => event.target.select()} className="min-w-0 flex-1" />
            <Button variant="ink" className="h-12 w-28" onClick={copy}>{copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}<span aria-live="polite">{copied ? "Copied" : "Copy"}</span></Button>
          </div>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${name} ${url}`)}`} target="_blank" rel="noreferrer" className={buttonClass({ variant: "outline" }, "w-full")}>
            <WhatsAppIcon className="size-4.5" /> Send on WhatsApp
          </a>
          {typeof navigator !== "undefined" && "share" in navigator && (
            <Button variant="outline" className="w-full" onClick={() => navigator.share({ title: name, url }).catch(() => undefined)}>More ways to share</Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
