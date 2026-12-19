export const fitmentHref = (make: string, model: string, year: number | string) =>
  `/fitment?${new URLSearchParams({ make, model, year: String(year) })}`;
