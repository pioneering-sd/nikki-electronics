"use client";

import { registerWarranty } from "@/app/actions/enquiries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { email, required } from "@/lib/validation";
import { FormField } from "./form-field";
import { CountryField, Done, formClass, previewNote, SendError, SpamGuard, useSend } from "./form-parts";
import { useValidatedForm } from "./use-validated-form";

const MAX_BYTES = 4 * 1024 * 1024;
const purchaseDate = (value: string) =>
  !value ? "Enter the date on your invoice." : value > new Date().toISOString().slice(0, 10) ? "This date is in the future." : null;

export function WarrantyForm() {
  const { result, pending, submit, reset } = useSend<"bad-file">(registerWarranty);
  const { errors, formProps } = useValidatedForm({
    name: required("Enter your name."), email, product: required("Enter the product name or SKU."),
    serial: required("Enter the serial or order number."), purchaseDate,
  }, (form) => {
    const input = form.elements.namedItem("invoice") as HTMLInputElement;
    const tooBig = (input.files?.[0]?.size ?? 0) > MAX_BYTES;
    input.setCustomValidity(tooBig ? "The file is over 4 MB. Choose a smaller one." : "");
    if (form.reportValidity()) submit(form);
  });
  if (result === "sent") return <Done title="Part registered." onReset={reset}>Keep your invoice. We will use these details if you ever need to claim.</Done>;
  if (result === "preview") return <Done title="Your details check out." onReset={reset}>{previewNote}</Done>;

  return (
    <form {...formProps} className={formClass}>
      <SpamGuard />
      <FormField label="Name" error={errors.name}>{(field) => <Input {...field} name="name" autoComplete="name" className="bg-white" />}</FormField>
      <FormField label="Email" error={errors.email}>{(field) => <Input {...field} name="email" type="email" autoComplete="email" className="bg-white" />}</FormField>
      <CountryField />
      <FormField label="Purchase date" error={errors.purchaseDate}>{(field) => <Input {...field} name="purchaseDate" type="date" className="bg-white" />}</FormField>
      <FormField label="Product" error={errors.product}>{(field) => <Input {...field} name="product" placeholder="Name or SKU" className="bg-white" />}</FormField>
      <FormField label="Serial or order number" error={errors.serial}>{(field) => <Input {...field} name="serial" className="bg-white" />}</FormField>
      <div className="sm:col-span-2">
        <FormField label="Invoice" optional hint="PDF, JPG, PNG or WebP, up to 4 MB. Only our support team can open it.">
          {(field) => <Input {...field} name="invoice" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(event) => event.target.setCustomValidity("")} className="bg-white py-2.5 file:mr-4 file:border-0 file:bg-transparent file:font-medium" />}
        </FormField>
      </div>
      <SendError result={result} />
      {result === "bad-file" && <p role="alert" className="text-danger sm:col-span-2">We could not read that file. Send a PDF, JPG, PNG or WebP under 4 MB.</p>}
      <Button type="submit" size="lg" disabled={pending} className="sm:justify-self-start">{pending ? "Sending" : "Register part"}</Button>
    </form>
  );
}
