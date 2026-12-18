"use server";

import { z } from "zod";
import { countries } from "@/lib/currency/countries";
import { createCatalogueClient } from "@/lib/supabase/server";

/** "preview" means the details are fine but no database is connected. */
export type EnquiryResult = "sent" | "preview" | "failed";

const text = (max: number) => z.string().trim().max(max);
const country = z.string().refine((code) => countries.some((entry) => entry.code === code));
const email = z.email().max(320);

const contactSchema = z.object({
  name: text(200).min(1),
  email,
  vehicle: text(200),
  country,
  message: text(5000).min(10),
});

const dealerSchema = z.object({
  company: text(200).min(1),
  name: text(200).min(1),
  email,
  phone: text(40).min(7),
  country,
  type: text(100).min(1),
  interests: z.array(text(60)).max(12),
  message: text(5000),
});

async function save(table: "contact_enquiries" | "dealer_enquiries", row: object): Promise<EnquiryResult> {
  const client = createCatalogueClient({ cached: false });
  if (!client) return "preview";
  const { error } = await client.from(table).insert(row);
  if (error) console.error(`Could not save to ${table}: ${error.code}`);
  return error ? "failed" : "sent";
}

const isBot = (form: FormData) => Boolean(form.get("website"));

export async function sendContactEnquiry(form: FormData): Promise<EnquiryResult> {
  if (isBot(form)) return "sent";
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "failed";
  const { country: country_code, ...row } = parsed.data;
  return save("contact_enquiries", { ...row, country_code });
}

export async function sendDealerEnquiry(form: FormData): Promise<EnquiryResult> {
  if (isBot(form)) return "sent";
  const parsed = dealerSchema.safeParse({ ...Object.fromEntries(form), interests: form.getAll("interests") });
  if (!parsed.success) return "failed";
  const { name: contact_name, country: country_code, type: business_type, ...row } = parsed.data;
  return save("dealer_enquiries", { ...row, contact_name, country_code, business_type });
}
