"use client";

import Link from "next/link";
import { useActionState } from "react";
import { verifyCode, type VerifyResult } from "@/app/actions/verify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

const answers: Record<VerifyResult, { title: string; body: string }> = {
  valid: { title: "Genuine.", body: "This code is on our list, and nobody has checked it before." },
  checked: { title: "Checked before.", body: "This code is on our list, but someone has checked it already. If that was not you, send us a photo of the pack." },
  not_found: { title: "Not found.", body: "This code is not on our list. Check it for typing mistakes. If it still fails, send us a photo of the pack." },
  limited: { title: "Too many tries.", body: "Please wait fifteen minutes, then try again." },
  offline: { title: "The check is not working right now.", body: "This says nothing about your part. Please try again later, or send us a photo of the pack." },
};

export function VerifyForm() {
  const [result, submit, pending] = useActionState(verifyCode, null);
  const answer = result && answers[result];
  return (
    <>
      <form action={submit} className="relative mt-8 max-w-lg overflow-x-clip">
        <div aria-hidden className="absolute -left-[999rem]"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label htmlFor="pack-code" className="mb-1.5 block text-[0.9375rem] font-medium">Code on the pack</label>
        <div className="flex gap-2">
          <Input id="pack-code" name="code" required maxLength={60} autoComplete="off" autoCapitalize="characters" spellCheck={false} className="min-w-0 flex-1 bg-white font-mono uppercase" />
          <Button type="submit" className="h-12" disabled={pending}>{pending ? "Checking" : "Check"}</Button>
        </div>
      </form>
      <div aria-live="polite" className="mt-6 max-w-lg">
        {answer && !pending && (
          <div data-result={result} className="rounded-md border border-line border-l-2 border-l-gold bg-white p-5">
            <p className="heading text-xl">{answer.title}</p>
            <p className="mt-2 text-soft">{answer.body}</p>
            {result !== "valid" && result !== "limited" && <Link href="/contact" className="link mt-3 inline-flex min-h-11 items-center">Contact us</Link>}
          </div>
        )}
      </div>
    </>
  );
}
