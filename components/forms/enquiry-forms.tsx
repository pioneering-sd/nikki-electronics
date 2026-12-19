"use client";

import { sendContactEnquiry, sendDealerEnquiry } from "@/app/actions/enquiries";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { contactTypes, dealerTypes } from "@/config/enquiries";
import { email, minLength, phone, required } from "@/lib/validation";
import { FormField } from "./form-field";
import { CountryField, Done, formClass, previewNote, SendError, SpamGuard, useSend } from "./form-parts";
import { useValidatedForm } from "./use-validated-form";

const businessTypes = ["Retail shop", "Workshop or garage", "Distributor or importer", "Online seller", "Fleet", "Other"];
const interests = ["LED headlights", "Fog lights", "LED auto bulbs", "Projector lenses", "Offroad lights", "Wiper blades", "Floor mats", "Accessories"];

export function DealerForm() {
  const { result, pending, submit, reset } = useSend(sendDealerEnquiry);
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
  if (result === "preview") return <Done title="Your details check out." onReset={reset}>{previewNote}</Done>;

  return (
    <form {...formProps} className={formClass}>
      <SpamGuard />
      <div className="sm:col-span-2">
        <FormField label="Enquiry type">
          {(field) => <Select {...field} name="enquiryType" className="bg-white">{dealerTypes.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</Select>}
        </FormField>
      </div>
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
      <SendError result={result} />
      <Button type="submit" size="lg" disabled={pending} className="sm:justify-self-start">{pending ? "Sending" : "Send enquiry"}</Button>
    </form>
  );
}

export function ContactForm() {
  const { result, pending, submit, reset } = useSend(sendContactEnquiry);
  const { errors, formProps } = useValidatedForm(
    { name: required("Enter your name."), email, message: minLength(10, "Tell us a little more, at least 10 characters.") },
    submit,
  );
  if (result === "sent") return <Done title="Message received." onReset={reset}>We will reply to the email address you gave.</Done>;
  if (result === "preview") return <Done title="Your details check out." onReset={reset}>{previewNote}</Done>;

  return (
    <form {...formProps} className={formClass}>
      <SpamGuard />
      <div className="sm:col-span-2">
        <FormField label="What is it about?">
          {(field) => <Select {...field} name="type" className="bg-white">{contactTypes.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</Select>}
        </FormField>
      </div>
      <FormField label="Name" error={errors.name}>{(field) => <Input {...field} name="name" autoComplete="name" className="bg-white" />}</FormField>
      <FormField label="Email" error={errors.email}>{(field) => <Input {...field} name="email" type="email" autoComplete="email" className="bg-white" />}</FormField>
      <FormField label="Car make, model and year" optional>{(field) => <Input {...field} name="vehicle" placeholder="Toyota Corolla 2021" className="bg-white" />}</FormField>
      <CountryField />
      <div className="sm:col-span-2">
        <FormField label="Message" error={errors.message}>{(field) => <Textarea {...field} name="message" className="min-h-40 bg-white" />}</FormField>
      </div>
      <SendError result={result} />
      <Button type="submit" size="lg" disabled={pending} className="sm:justify-self-start">{pending ? "Sending" : "Send message"}</Button>
    </form>
  );
}
