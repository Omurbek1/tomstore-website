import type Product from "@models/product.model";
import { mapStorefrontProduct, type StorefrontHomeResponse } from "@utils/__api__/storefront";

const ROW_SIZE = 10;
const ROW_COLUMNS = 5;

/** Подборки «по задаче»: ключ перевода → раздел каталога. */
export const TASK_HREFS = {
  study: "/catalog/laptops/study",
  office: "/catalog/printers/office",
  gaming: "/catalog/laptops/gaming",
  design: "/catalog/laptops/design",
  print: "/catalog/printers/home",
} as const;

export type HomeRows = Record<"sale" | "fresh" | "popular", Product[]>;

/** Товары для главной: только с фото, без повторов и без нулевого остатка. */
const pick = (raw: StorefrontHomeResponse["newProducts"] | undefined, used: Set<string>): Product[] => {
  const out: Product[] = [];
  for (const item of raw ?? []) {
    if (!item.mainImage || used.has(item.id) || out.length >= ROW_SIZE) continue;
    const product = mapStorefrontProduct(item);
    if (product.quantity === 0 && product.availabilityLabel !== "Под заказ") continue;
    out.push(product);
  }
  // На компьютере в ряду пять карточек: неполный второй ряд не показываем.
  const full = out.length > ROW_COLUMNS ? out.slice(0, out.length - (out.length % ROW_COLUMNS)) : out;
  full.forEach((product) => used.add(String(product.id)));
  return full;
};

/** Ряды главной — одни правила для сервера и для выбранного магазина в браузере. */
export const homeRows = (home: StorefrontHomeResponse): HomeRows => {
  const used = new Set<string>();
  return {
    sale: pick(home.saleProducts, used),
    fresh: pick(home.newProducts, used),
    popular: pick([...(home.popularProducts ?? []), ...(home.recommendedProducts ?? [])], used),
  };
};
