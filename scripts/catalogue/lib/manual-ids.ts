/**
 * Ids for products typed in by hand. Built from the address and the options, so
 * loading a spreadsheet again updates the same rows instead of adding new ones.
 */
export const manualIds = (slug: string) => ({
  product: `manual:${slug}`,
  variant: (options: Record<string, string>) =>
    ["manual", slug, ...Object.entries(options).sort(([a], [b]) => a.localeCompare(b)).map(([name, value]) => `${name}=${value}`)].join(":"),
});
