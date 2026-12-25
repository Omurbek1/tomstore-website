import type Product from "@models/product.model";
import type { StorefrontCatalogParams } from "@utils/__api__/storefront";

/**
 * Отделы 3D-зала. always — отдел есть в магазине всегда: пока его товаров нет
 * в CRM, в зале стоят модели без цен и кнопка «Спросить» (решение владельца).
 */
export const HALL_ZONES = [
  { key: "laptops", model: "laptop", href: "/catalog/laptops", params: { category: "noutbuki,igrovye-noutbuki" }, kinds: null, always: false },
  { key: "pc", model: "pc", href: "/catalog/kompyutery", params: { kind: "pc" }, kinds: ["pc"], always: true },
  { key: "monitors", model: "monitor", href: "/catalog/monitory", params: { kind: "monitor" }, kinds: ["monitor"], always: true },
  { key: "printers", model: "printer", href: "/catalog/printers", params: { kind: "printer" }, kinds: ["printer", "mfu"], always: false },
  { key: "accessories", model: "box", href: "/catalog/accessories", params: { category: "aksessuary,periferiya" }, kinds: null, always: false },
] as const;

export type HallZoneKey = (typeof HALL_ZONES)[number]["key"];
export type HallModel = (typeof HALL_ZONES)[number]["model"];

export type HallZone = { key: HallZoneKey; model: HallModel; href: string; products: Product[] };

export const ZONE_SIZE = 12;
const NO_PHOTO = "no-photo";

export const zoneParams = (params: StorefrontCatalogParams): StorefrontCatalogParams => ({
  ...params,
  pageSize: 48,
  sort: "popular",
});

/** products — товары отделов в порядке HALL_ZONES. */
export const buildZones = (products: Product[][]): HallZone[] =>
  HALL_ZONES.map(({ key, model, href, kinds }, i) => ({ key, model, href, products: pickForHall(products[i], kinds) })).filter(
    (zone, i) => zone.products.length > 0 || HALL_ZONES[i].always,
  );

/** В зал — только то, что можно купить, и с фото. Прежний бэкенд не знает kind — сверяем сами. */
export const pickForHall = (products: Product[], kinds: readonly string[] | null): Product[] =>
  products
    .filter(
      (p) =>
        ((p.quantity ?? 0) > 0 || p.availabilityLabel === "Под заказ") &&
        !!p.thumbnail &&
        !p.thumbnail.includes(NO_PHOTO) &&
        (!kinds || kinds.includes(p.specs?.kind ?? "")),
    )
    // Снятые по кругу — первыми: их видно по-настоящему.
    .sort((a, b) => Number(!!b.hasSpin) - Number(!!a.hasSpin))
    .slice(0, ZONE_SIZE);
