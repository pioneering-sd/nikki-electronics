/** The `type` column of the enquiry tables. Values must match its check constraint. */
export const contactTypes = [
  { value: "general", label: "General question" },
  { value: "dealer", label: "Dealer" },
  { value: "oem_odm", label: "OEM/ODM" },
  { value: "packaging", label: "Packaging and custom branding" },
  { value: "bulk_quote", label: "Bulk quote" },
] as const;

export const dealerTypes = [
  { value: "dealer", label: "Dealer account" },
  { value: "oem_odm", label: "OEM/ODM" },
  { value: "packaging", label: "Packaging and custom branding" },
  { value: "bulk_quote", label: "Bulk quote" },
] as const;
