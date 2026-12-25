import type Product from "@models/product.model";

export type ProductContent = {
  specs: Array<{ name: string; value: string }>;
  /** Строки без названия («Характеристика: …») — списком. */
  notes: string[];
};

const GENERIC = /^(характерист|features?$|specifications?$|мүнөздөмө)/i;
const MARKER = /^[\s•●▪■✓✔✅-]+/;
const clean = (value?: string | null) => String(value ?? "").replace(/\s+/g, " ").trim();

/** Характеристики из CRM без повторов и без строк, повторяющих название. */
export const productContent = (title: string, attributes: Product["attributes"] = []): ProductContent => {
  const seen = new Set<string>();
  const out: ProductContent = { specs: [], notes: [] };
  for (const attribute of attributes) {
    const name = clean(attribute.name);
    const value = clean(attribute.value).replace(MARKER, "");
    const key = `${name}:${value}`.toLowerCase();
    if (!name || !value || seen.has(key) || value.toLowerCase() === title.toLowerCase()) continue;
    seen.add(key);
    if (GENERIC.test(name)) out.notes.push(value);
    else out.specs.push({ name, value });
  }
  return out;
};
