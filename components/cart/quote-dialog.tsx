"use client";

import { sendQuoteRequest } from "@/app/actions/enquiries";
import { FormField } from "@/components/forms/form-field";
import { CountryField, Done, formClass, previewNote, SendError, SpamGuard, useSend } from "@/components/forms/form-parts";
import { useValidatedForm } from "@/components/forms/use-validated-form";
import { Button } from "@/components/ui/button";
import { CloseButton, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/field";
import { email, required } from "@/lib/validation";
import { useCart } from "./cart-provider";
import { orderNote } from "./order-extras";

function QuoteForm() {
  const { lines } = useCart();
  const note = orderNote.useStore();
  const { result, pending, submit, reset } = useSend(sendQuoteRequest);
  const { errors, formProps } = useValidatedForm({ name: required("Enter your name."), email }, submit);
  if (result === "sent") return <Done title="Quote requested." onReset={reset}>We will reply to the email address you gave. Your cart stays as it is.</Done>;
  if (result === "preview") return <Done title="Your details check out." onReset={reset}>{previewNote}</Done>;

  const payload = lines.map(({ slug, name, sku, optionLabel, quantity }) => ({ slug, name, sku, options: optionLabel, quantity }));
  return (
    <form {...formProps} className={formClass}>
      <SpamGuard />
      <input type="hidden" name="lines" value={JSON.stringify(payload)} />
      <FormField label="Name" error={errors.name}>{(field) => <Input {...field} name="name" autoComplete="name" />}</FormField>
      <FormField label="Email" error={errors.email}>{(field) => <Input {...field} name="email" type="email" autoComplete="email" />}</FormField>
      <div className="sm:col-span-2"><CountryField /></div>
      <div className="sm:col-span-2">
        <FormField label="Anything we should know" optional>{(field) => <Textarea {...field} name="message" defaultValue={note} maxLength={3000} placeholder="Quantities you expect, delivery city, deadline" />}</FormField>
      </div>
      <SendError result={result} />
      <Button type="submit" size="lg" disabled={pending} className="sm:justify-self-start">{pending ? "Sending" : "Send request"}</Button>
    </form>
  );
}

export function QuoteDialog({ className }: { className?: string }) {
  const { lines, count } = useCart();
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="outline" size="lg" className={className}>Request a quote</Button></DialogTrigger>
      <DialogContent className="max-w-xl">
        <div className="flex items-start justify-between gap-4 border-b border-line py-4 pl-5 pr-2.5 md:pl-7">
          <div>
            <DialogTitle className="heading text-xl">Request a quote</DialogTitle>
            <DialogDescription className="mt-1 text-[0.9375rem] text-soft">
              We receive your cart: {lines.length} {lines.length === 1 ? "part" : "parts"}, {count} {count === 1 ? "piece" : "pieces"}.
            </DialogDescription>
          </div>
          <CloseButton />
        </div>
        <div className="p-5 md:p-7"><QuoteForm /></div>
      </DialogContent>
    </Dialog>
  );
}
