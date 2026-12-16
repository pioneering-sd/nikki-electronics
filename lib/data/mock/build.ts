import { usd } from "@/lib/currency/money";
import type {
  Brand, CategorySlug, Product, ProductFeature, ProductImage, ProductOption, ProductVariant, Spec,
} from "../types";
import { categories } from "./categories";

export const SOCKETS = ["H1", "H4", "H7", "H11", "9005", "9006", "9012"];
export const LENGTHS = ["14", "16", "17", "18", "19", "20", "21", "22", "24", "26", "28"].map((n) => `${n}"`);
export const ADAPTERS = ["A", "B1", "B2", "B5", "C", "H"];

export interface ProductSeed {
  slug: string;
  name: string;
  brand?: Brand;
  sku: string;
  category: CategorySlug;
  subcategory: string;
  keySpecs: string;
  description: string;
  price: number;
  variants?: { options: ProductOption[]; rows: ProductVariant[] };
  stock?: boolean;
  images?: ProductImage[];
  specs: [label: string, value: string][];
  inTheBox: string[];
  fitment: string[];
  warranty: string;
  features: ProductFeature[];
  bestSeller?: boolean;
  createdAt: string;
}

/** Fills in everything a page needs from a short seed. */
export function buildProduct(seed: ProductSeed): Product {
  const variants: ProductVariant[] = seed.variants?.rows ?? [
    { id: seed.sku, sku: seed.sku, options: {}, price: usd(seed.price), inStock: seed.stock ?? true },
  ];
  const prices = variants.map((variant) => variant.price.usd);
  const lowest = Math.min(...prices);
  const options = seed.variants?.options ?? [];
  const valuesOf = (name: string) => options.find((option) => option.name === name)?.values ?? [];
  const specs: Spec[] = [
    { label: "Brand", value: seed.brand ?? "Diode" },
    ...seed.specs.map(([label, value]) => ({ label, value })),
    { label: "Warranty", value: seed.warranty },
  ];

  return {
    id: seed.sku,
    slug: seed.slug,
    name: seed.name,
    brand: seed.brand ?? "Diode",
    sku: seed.sku,
    category: seed.category,
    categoryName: categories.find((category) => category.slug === seed.category)!.singular,
    subcategory: seed.subcategory,
    keySpecs: seed.keySpecs,
    description: seed.description,
    image: seed.images?.[0] ?? null,
    images: seed.images ?? [],
    price: usd(lowest),
    hasPriceRange: Math.max(...prices) > lowest,
    sizes: [...valuesOf("Bulb socket"), ...valuesOf("Length")],
    sizesInStock: [...new Set(variants.filter((variant) => variant.inStock).flatMap(({ options: chosen }) => chosen["Bulb socket"] ?? chosen.Length ?? []))],
    adapters: valuesOf("Adapter"),
    inStock: variants.some((variant) => variant.inStock),
    isBestSeller: seed.bestSeller ?? false,
    createdAt: seed.createdAt,
    options,
    variants,
    specs,
    inTheBox: seed.inTheBox,
    fitment: seed.fitment,
    warranty: seed.warranty,
    features: seed.features,
  };
}

export function socketVariants(sku: string, price: number, sockets = SOCKETS, soldOut: string[] = []) {
  const options: ProductOption[] = [{ name: "Bulb socket", control: "chips", values: sockets }];
  const rows = sockets.map<ProductVariant>((socket) => ({
    id: `${sku}-${socket}`,
    sku: `${sku}-${socket}`,
    options: { "Bulb socket": socket },
    price: usd(price),
    inStock: !soldOut.includes(socket),
  }));
  return { options, rows };
}

/** Longer blades cost more: `step` is added for each size up the list. */
export function wiperVariants(
  sku: string,
  price: number,
  { lengths = LENGTHS, adapters = ADAPTERS, step = 0.5, soldOut = [] as string[] } = {},
) {
  const options: ProductOption[] = [
    { name: "Length", control: "chips", values: lengths },
    { name: "Adapter", control: "chips", values: adapters, help: "adapter-chart" },
  ];
  const rows = lengths.flatMap((length, index) =>
    adapters.map<ProductVariant>((adapter) => {
      const size = length.replace('"', "");
      return {
        id: `${sku}-${size}-${adapter}`,
        sku: `${sku}-${size}-${adapter}`,
        options: { Length: length, Adapter: adapter },
        price: usd(price + index * step),
        // "28" sells out a whole length, "24/H" a single combination.
        inStock: !soldOut.includes(size) && !soldOut.includes(`${size}/${adapter}`),
      };
    }),
  );
  return { options, rows };
}

const MAT_COLORS: Record<string, string> = { Black: "#1c1c1c", Gray: "#8b8b88", Beige: "#c9b48f" };

const VEHICLES: Record<string, string[]> = {
  Honda: ["City 2020 on", "Civic 2022 on", "CR-V 2023 on"],
  Hyundai: ["Creta 2020 on", "Tucson 2021 on"],
  Kia: ["Seltos 2019 on", "Sportage 2022 on"],
  Nissan: ["Patrol 2017 to 2024", "X-Trail 2022 on"],
  Toyota: ["Corolla 2019 on", "Fortuner 2016 on", "Hilux 2016 on", "Land Cruiser 300 2021 on"],
};

export function matVariants(sku: string, price: number, colors = Object.keys(MAT_COLORS), soldOut: string[] = []) {
  const vehicles = Object.entries(VEHICLES).flatMap(([make, models]) => models.map((model) => ({ make, model })));
  const options: ProductOption[] = [
    { name: "Make", control: "select", values: Object.keys(VEHICLES) },
    { name: "Model", control: "select", values: vehicles.map(({ model }) => model) },
    { name: "Color", control: "swatch", values: colors, swatches: MAT_COLORS },
  ];
  const rows = vehicles.flatMap(({ make, model }) =>
    colors.map<ProductVariant>((color) => {
      const code = `${make.slice(0, 3)}-${model.replace(/ (20\d\d).*/, "").replace(/[^A-Za-z0-9]/g, "").slice(0, 6)}`;
      const id = `${sku}-${code}-${color.slice(0, 2)}`.toUpperCase();
      return {
        id,
        sku: id,
        options: { Make: make, Model: model, Color: color },
        price: usd(price),
        inStock: !soldOut.some((entry) => `${make} ${model} ${color}`.includes(entry)),
      };
    }),
  );
  return { options, rows };
}

export function choiceVariants(sku: string, name: string, values: [value: string, price: number, inStock?: boolean][]) {
  const options: ProductOption[] = [{ name, control: "chips", values: values.map(([value]) => value) }];
  const rows = values.map<ProductVariant>(([value, price, inStock = true]) => {
    const id = `${sku}-${value.replace(/[^A-Za-z0-9]/g, "").toUpperCase()}`;
    return { id, sku: id, options: { [name]: value }, price: usd(price), inStock };
  });
  return { options, rows };
}
