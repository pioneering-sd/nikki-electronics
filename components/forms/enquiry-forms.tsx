"use client";

import { useState, useTransition, type ReactNode } from "react";
import { sendContactEnquiry, sendDealerEnquiry, type EnquiryResult } from "@/app/actions/enquiries";
import { useCurrency } from "@/components/currency/currency-provider";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { countries } from "@/lib/currency/countries";
import { email, minLength, phone, required } from "@/lib/validation";
import { FormField } from "./form-field";
import { useValidatedForm } from "./use-validated-form";

function CountryField({ error }: { error?: string | null }) {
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

/** People never see this field. Bots fill it in, and the server then drops the message. */
function Trap() {
  return (
    <div aria-hidden className="absolute -left-[999rem]">
      <label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

function useEnquiry(send: (form: FormData) => Promise<EnquiryResult>) {
  const [result, setResult] = useState<EnquiryResult | null>(null);
  const [pending, startTransition] = useTransition();
  const submit = (form: HTMLFormElement) => {
    const data = new FormData(form);
    startTransition(async () => setResult(await send(data).catch((): EnquiryResult => "failed")));
  };
  return { result, pending, submit, reset: () => setResult(null) };
}

function SendError() {
  return <p role="alert" className="text-danger sm:col-span-2">That did not send. Check your connection and try again in a minute.</p>;
}

/** Shown in place of the form after it is sent, or checked when there is nowhere to send it. */
function Done({ title, children, onReset }: { title: string; children: ReactNode; onReset: () => void }) {
  return (
    <div role="status" className="rounded-md border border-line border-l-2 border-l-gold bg-white p-7 md:p-9">
      <p className="heading text-2xl">{title}</p>
      <p className="mt-3 text-soft">{children}</p>
      <Button variant="outline" className="mt-6" onClick={onReset}>Back to the form</Button>
    </div>
  );
}

const businessTypes = ["Retail shop", "Workshop or garage", "Distributor or importer", "Online seller", "Fleet", "Other"];
const interests = ["LED headlights", "Fog lights", "LED auto bulbs", "Projector lenses", "Offroad lights", "Wiper blades", "Floor mats", "Accessories"];

export function DealerForm() {
  const { result, pending, submit, reset } = useEnquiry(sendDealerEnquiry);
  const { errors, formProps } = useValidatedForm(
    {
      company: required("Enter your company name."),
      name: required("Enter a contact name."),
      email,
      phone,
      type: required("Choose the closest match."),
    },
    submit,
  );
  if (result === "sent") return <Done title="Enquiry received." onReset={reset}>We will reply to the email address you gave.</Done>;
  if (result === "preview") return <Done title="Your details check out." onReset={reset}>This is a design preview, so nothing was sent. Dealer enquiries go live with the store.</Done>;

  return (
    <form {...formProps} className="relative grid gap-5 overflow-x-clip sm:grid-cols-2">
      <Trap />
      <FormField label="Company" error={errors.company}>{(field) => <Input {...field} name="company" autoComplete="organization" className="bg-white" />}</FormField>
      <FormField label="Contact name" error={errors.name}>{(field) => <Input {...field} name="name" autoComplete="name" className="bg-white" />}</FormField>
      <FormField label="Email" error={errors.email}>{(field) => <Input {...field} name="email" type="email" autoComplete="email" className="bg-white" />}</FormField>
      <FormField label="Phone or WhatsApp" error={errors.phone}>{(field) => <Input {...field} name="phone" type="tel" autoComplete="tel" placeholder="+" className="bg-white" />}</FormField>
      <CountryField />
      <FormField label="Type of business" error={errors.type}>
        {(field) => (
          <Select {...field} name="type" defaultValue="" className="bg-white">
            <option value="" disabled>Choose one</option>
            {businessTypes.map((type) => <option key={type}>{type}</option>)}
          </Select>
        )}
      </FormField>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-[0.9375rem] font-medium">What would you stock? <span className="font-normal text-soft">(optional)</span></legend>
        <div className="flex flex-wrap gap-2">
          {interests.map((interest) => (
            <label key={interest} className="cursor-pointer">
              <input type="checkbox" name="interests" value={interest} className="peer sr-only" />
              <span className="inline-flex h-11 items-center rounded-md border border-line-strong bg-white px-4 text-[0.9375rem] transition-colors hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">{interest}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2">
        <FormField label="Anything else" optional hint="Expected volumes, cities you cover, brands you carry now.">{(field) => <Textarea {...field} name="message" className="bg-white" />}</FormField>
      </div>
      {result === "failed" && <SendError />}
      <Button type="submit" size="lg" disabled={pending} className="sm:justify-self-start">{pending ? "Sending" : "Send enquiry"}</Button>
    </form>
  );
}

export function ContactForm() {
  const { result, pending, submit, reset } = useEnquiry(sendContactEnquiry);
  const { errors, formProps } = useValidatedForm(
    { name: required("Enter your name."), email, message: minLength(10, "Tell us a little more, at least 10 characters.") },
    submit,
  );
  if (result === "sent") return <Done title="Message received." onReset={reset}>We will reply to the email address you gave.</Done>;
  if (result === "preview") return <Done title="Your details check out." onReset={reset}>This is a design preview, so nothing was sent. The contact form goes live with the store.</Done>;

  return (
    <form {...formProps} className="relative grid gap-5 overflow-x-clip sm:grid-cols-2">
      <Trap />
      <FormField label="Name" error={errors.name}>{(field) => <Input {...field} name="name" autoComplete="name" className="bg-white" />}</FormField>
      <FormField label="Email" error={errors.email}>{(field) => <Input {...field} name="email" type="email" autoComplete="email" className="bg-white" />}</FormField>
      <FormField label="Car make, model and year" optional>{(field) => <Input {...field} name="vehicle" placeholder="Toyota Corolla 2021" className="bg-white" />}</FormField>
      <CountryField />
      <div className="sm:col-span-2">
        <FormField label="Message" error={errors.message}>{(field) => <Textarea {...field} name="message" className="min-h-40 bg-white" />}</FormField>
      </div>
      {result === "failed" && <SendError />}
      <Button type="submit" size="lg" disabled={pending} className="sm:justify-self-start">{pending ? "Sending" : "Send message"}</Button>
    </form>
  );
}
