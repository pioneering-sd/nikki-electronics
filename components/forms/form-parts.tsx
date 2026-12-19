"use client";

import Script from "next/script";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import type { FormResult } from "@/app/actions/enquiries";
import { useCurrency } from "@/components/currency/currency-provider";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { countries } from "@/lib/currency/countries";
import { FormField } from "./form-field";

export function CountryField({ error }: { error?: string | null }) {
  const { country } = useCurrency();
  return (
    <FormField label="Country" error={error}>
      {(field) => (
        <Select {...field} key={country.code} name="country" defaultValue={country.code} autoComplete="country" className="bg-white">
          {countries.map((entry) => <option key={entry.code} value={entry.code}>{entry.name}</option>)}
        </Select>
      )}
    </FormField>
  );
}

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
interface TurnstileApi { render: (element: HTMLElement, options: { sitekey: string }) => string; remove: (id: string) => void }
const turnstile = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

function Turnstile({ sitekey }: { sitekey: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const api = turnstile();
    if (!ready || !api || !ref.current) return;
    const id = api.render(ref.current, { sitekey });
    return () => api.remove(id);
  }, [ready, sitekey]);
  return (
    <>
      <Script id="turnstile" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setReady(true)} />
      <div ref={ref} className="min-h-16 sm:col-span-full" />
    </>
  );
}

/**
 * Goes inside every public form. The hidden field is a trap: people never see
 * it, bots fill it in, and the server then drops the message.
 */
export function SpamGuard() {
  return (
    <>
      <div aria-hidden className="absolute -left-[999rem]">
        <label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {siteKey && <Turnstile sitekey={siteKey} />}
    </>
  );
}

export function useSend<R extends string = FormResult>(send: (form: FormData) => Promise<R | FormResult>) {
  const [result, setResult] = useState<R | FormResult | null>(null);
  const [pending, startTransition] = useTransition();
  const submit = (form: HTMLFormElement) => {
    const data = new FormData(form);
    startTransition(async () => setResult(await send(data).catch((): FormResult => "failed")));
  };
  return { result, pending, submit, reset: () => setResult(null) };
}

export function SendError({ result }: { result: string | null }) {
  const text = result === "failed" ? "That did not send. Check the form and your connection, then try again."
    : result === "limited" ? "That is a lot of messages in a short time. Please try again in ten minutes." : "";
  return text && <p role="alert" className="text-danger sm:col-span-full">{text}</p>;
}

/** Shown in place of the form after it is sent, or checked when there is nowhere to send it. */
export function Done({ title, children, onReset }: { title: string; children: ReactNode; onReset: () => void }) {
  return (
    <div role="status" className="rounded-md border border-line border-l-2 border-l-gold bg-white p-7 md:p-9">
      <p className="heading text-2xl">{title}</p>
      <p className="mt-3 text-soft">{children}</p>
      <Button variant="outline" className="mt-6" onClick={onReset}>Back to the form</Button>
    </div>
  );
}

export const previewNote = "This copy of the site has no database connected, so nothing was sent.";
export const formClass = "relative grid gap-5 overflow-x-clip sm:grid-cols-2";
