import type { Product, ProductOption, ProductVariant } from "./data/types";

export type Selection = Record<string, string>;

const matches = (variant: ProductVariant, selection: Selection, names: string[]) =>
  names.every((name) => variant.options[name] === selection[name]);

/** Starts on the first variant that can be bought. */
export function initialSelection(product: Product): Selection {
  return { ...(product.variants.find((variant) => variant.inStock) ?? product.variants[0]).options };
}

export function findVariant(product: Product, selection: Selection): ProductVariant | undefined {
  return product.variants.find((variant) => matches(variant, selection, product.options.map((option) => option.name)));
}

export interface OptionState {
  option: ProductOption;
  values: { value: string; inStock: boolean }[];
}

/**
 * Values offered for each option, given the options above it. Choosing a make
 * narrows the models. A value is in stock if any variant under it can be bought.
 */
export function optionStates(product: Product, selection: Selection): OptionState[] {
  return product.options.map((option, index) => {
    const above = product.options.slice(0, index).map((entry) => entry.name);
    const reachable = product.variants.filter((variant) => matches(variant, selection, above));
    return {
      option,
      values: option.values.flatMap((value) => {
        const rows = reachable.filter((variant) => variant.options[option.name] === value);
        return rows.length > 0 ? [{ value, inStock: rows.some((variant) => variant.inStock) }] : [];
      }),
    };
  });
}

/** Applies a choice, keeping later options when they still exist. */
export function choose(product: Product, selection: Selection, name: string, value: string): Selection {
  const next: Selection = { ...selection, [name]: value };
  const start = product.options.findIndex((option) => option.name === name);
  for (let index = start + 1; index < product.options.length; index++) {
    const values = optionStates(product, next)[index].values;
    const key = product.options[index].name;
    if (!values.some((entry) => entry.value === next[key])) {
      next[key] = (values.find((entry) => entry.inStock) ?? values[0]).value;
    }
  }
  return next;
}

export function selectionLabel(product: Product, selection: Selection): string {
  return product.options
    .map(({ name }) => (name === "Adapter" ? `Adapter ${selection[name]}` : selection[name]))
    .join(", ");
}
