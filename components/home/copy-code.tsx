"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/ui/toast";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      toast(`Your code is ${code}`);
    }
  };
  return (
    <button type="button" onClick={copy} className="inline-flex h-11 items-center gap-2.5 rounded-md border border-dashed border-ink px-4 font-mono text-[0.9375rem] font-medium transition-colors hover:bg-ink/10">
      {code}
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : "Copy code"}</span>
    </button>
  );
}
