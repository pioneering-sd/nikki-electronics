"use client";

import { requestStockNotice } from "@/app/actions/enquiries";
import { previewNote, SendError, SpamGuard, useSend } from "@/components/forms/form-parts";
import { useValidatedForm } from "@/components/forms/use-validated-form";
import { useCurrency } from "@/components/currency/currency-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { email } from "@/lib/validation";

/** Under a sold-out option. One email when it is back, nothing else. */
export function NotifyForm({ slug, variantId, label }: { slug: string; variantId: string; label: string }) {
  const { country } = useCurrency();
  const { result, pending, submit } = useSend(requestStockNotice);
  const { errors, formProps } = useValidatedForm({ email }, submit);

  if (result === "sent" || result === "preview") {
    return <p role="status" className="mt-4 rounded-md border border-line border-l-2 border-l-gold bg-white p-4 text-[0.9375rem]">{result === "sent" ? "Noted. We will email you once when it is back in stock." : previewNote}</p>;
  }
  return (
    <form {...formProps} aria-label="Back in stock notice" className="relative mt-4 overflow-x-clip rounded-md border border-line bg-white p-4">
      <SpamGuard />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="variantId" value={variantId} />
      <input type="hidden" name="variantLabel" value={label} />
      <input type="hidden" name="country" value={country.code} />
      <p className="font-medium">Tell me when it is back</p>
      <div className="mt-2.5 flex flex-wrap gap-2 sm:flex-nowrap">
        <Input name="email" type="email" autoComplete="email" placeholder="name@example.com" aria-label="Email address" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "notify-error" : undefined} className="min-w-0 flex-1" />
        <Button type="submit" variant="ink" className="h-12" disabled={pending}>{pending ? "Sending" : "Notify me"}</Button>
      </div>
      {errors.email && <p id="notify-error" className="mt-2 text-sm text-danger">{errors.email}</p>}
      <SendError result={result} />
    </form>
  );
}
