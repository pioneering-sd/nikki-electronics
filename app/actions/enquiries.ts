"use server";

import { z } from "zod";
import { contactTypes, dealerTypes } from "@/config/enquiries";
import { countries } from "@/lib/currency/countries";
import { withinLimit } from "@/lib/server/rate-limit";
import { passesTurnstile } from "@/lib/server/turnstile";
import { createAdminClient } from "@/lib/supabase/admin";
import { createCatalogueClient } from "@/lib/supabase/server";

/** "preview" means the details are fine but no database is connected. */
export type FormResult = "sent" | "preview" | "failed" | "limited";

const text = (max: number) => z.string().trim().max(max);
const country = z.string().refine((code) => countries.some((entry) => entry.code === code));
const email = z.email().max(320);

type InsertTable = "contact_enquiries" | "dealer_enquiries" | "notify_requests" | "warranty_registrations";
const ALREADY_THERE = "23505";

async function save(table: InsertTable, row: object): Promise<FormResult> {
  const client = createCatalogueClient({ cached: false });
  if (!client) return "preview";
  const { error } = await client.from(table).insert(row);
  // Asking twice to be notified is fine, and no one learns who asked before.
  if (!error || (table === "notify_requests" && error.code === ALREADY_THERE)) return "sent";
  console.error(`Could not save to ${table}: ${error.code}`);
  return "failed";
}

/** Drops bots quietly, then checks Turnstile, the number of tries and the fields, in that order. */
async function handle<S extends z.ZodType>(
  action: string, form: FormData, schema: S, store: (data: z.output<S>) => Promise<FormResult>, input: object = Object.fromEntries(form),
): Promise<FormResult> {
  if (form.get("website")) return "sent";
  const parsed = schema.safeParse(input);
  if (!parsed.success) return "failed";
  if (!(await withinLimit(action, 5, 600))) return "limited";
  if (!(await passesTurnstile(form))) return "failed";
  return store(parsed.data);
}

const contactSchema = z.object({
  type: z.enum(contactTypes.map(({ value }) => value)),
  name: text(200).min(1), email, vehicle: text(200), country, message: text(5000).min(10),
});

export async function sendContactEnquiry(form: FormData): Promise<FormResult> {
  return handle("contact", form, contactSchema, ({ country: country_code, ...row }) => save("contact_enquiries", { ...row, country_code }));
}

const dealerSchema = z.object({
  enquiryType: z.enum(dealerTypes.map(({ value }) => value)),
  company: text(200).min(1), name: text(200).min(1), email, phone: text(40).min(7), country,
  type: text(100).min(1), interests: z.array(text(60)).max(12), message: text(5000),
});

export async function sendDealerEnquiry(form: FormData): Promise<FormResult> {
  return handle("dealer", form, dealerSchema,
    ({ name: contact_name, country: country_code, type: business_type, enquiryType: type, ...row }) =>
      save("dealer_enquiries", { ...row, type, contact_name, country_code, business_type }),
    { ...Object.fromEntries(form), interests: form.getAll("interests") });
}

const lineSchema = z.object({
  slug: text(200), name: text(300), sku: text(120), options: text(300), quantity: z.number().int().min(1).max(999),
});
const quoteSchema = z.object({
  name: text(200).min(1), email, country, message: text(3000),
  lines: z.string().max(40000).transform((raw, context) => {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      context.addIssue({ code: "custom", message: "Not JSON" });
      return z.NEVER;
    }
  }).pipe(z.array(lineSchema).min(1).max(100)),
});

/** A contact enquiry that carries the cart. Prices are left out, because the quote sets them. */
export async function sendQuoteRequest(form: FormData): Promise<FormResult> {
  return handle("quote", form, quoteSchema, ({ country: country_code, lines, message, ...row }) =>
    save("contact_enquiries", { ...row, type: "bulk_quote", country_code, message: message || "Quote request for the attached cart.", cart_lines: lines }));
}

const notifySchema = z.object({ email, slug: text(200).min(1), variantId: text(120).min(1), variantLabel: text(200), country });

export async function requestStockNotice(form: FormData): Promise<FormResult> {
  return handle("notify", form, notifySchema, ({ email: address, slug, variantId, variantLabel, country: country_code }) =>
    save("notify_requests", { email: address, product_slug: slug, variant_id: variantId, variant_label: variantLabel, country_code }));
}

const MAX_INVOICE_BYTES = 4 * 1024 * 1024;
/** Told apart by their first bytes, because the type a browser sends can be anything. */
const invoiceTypes = [
  { type: "application/pdf", extension: "pdf", matches: (head: string) => head.startsWith("%PDF-") },
  { type: "image/jpeg", extension: "jpg", matches: (head: string) => head.startsWith("\xff\xd8\xff") },
  { type: "image/png", extension: "png", matches: (head: string) => head.startsWith("\x89PNG\r\n\x1a\n") },
  { type: "image/webp", extension: "webp", matches: (head: string) => head.startsWith("RIFF") && head.slice(8, 12) === "WEBP" },
];

const warrantySchema = z.object({
  name: text(200).min(1), email, country, product: text(200).min(1), serial: text(120).min(1),
  purchaseDate: z.iso.date().refine((date) => date > "2000-01-01" && new Date(date) <= new Date(Date.now() + 864e5)),
});

export async function registerWarranty(form: FormData): Promise<FormResult | "bad-file"> {
  const file = form.get("invoice");
  const invoice = file instanceof File && file.size > 0 ? file : null;
  const fields = Object.fromEntries([...form].filter(([key]) => key !== "invoice"));
  let badFile = false;

  const result = await handle("warranty", form, warrantySchema, async ({ country: country_code, serial, purchaseDate, ...data }) => {
    const row = { ...data, country_code, serial_or_order: serial, purchase_date: purchaseDate };
    if (!invoice) return save("warranty_registrations", row);

    const body = Buffer.from(await invoice.arrayBuffer());
    const kind = invoiceTypes.find(({ matches }) => matches(body.subarray(0, 12).toString("latin1")));
    if (!kind || body.length > MAX_INVOICE_BYTES) {
      badFile = true;
      return "failed";
    }
    const admin = createAdminClient();
    if (!admin) return createCatalogueClient({ cached: false }) ? "failed" : "preview";
    const path = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${kind.extension}`;
    const bucket = admin.storage.from("warranty-invoices");
    const upload = await bucket.upload(path, body, { contentType: kind.type });
    if (upload.error) {
      console.error(`Invoice upload failed: ${upload.error.message}`);
      return "failed";
    }
    const { error } = await admin.from("warranty_registrations").insert({ ...row, invoice_path: path });
    if (!error) return "sent";
    console.error(`Could not save to warranty_registrations: ${error.code}`);
    await bucket.remove([path]);
    return "failed";
  }, fields);
  return badFile ? "bad-file" : result;
}
