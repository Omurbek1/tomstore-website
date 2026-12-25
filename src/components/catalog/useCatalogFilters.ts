"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { StorefrontCatalogParams } from "@utils/__api__/storefront";

export const FACET_KEYS = ["cpu", "ram", "ssd", "gpu", "screen", "print", "color", "wifi", "ciss"] as const;
const FILTER_KEYS = ["stock", "discount", "brand", "minPrice", "maxPrice", ...FACET_KEYS] as const;

export type FilterKey = (typeof FILTER_KEYS)[number];
export type Filters = Partial<Record<FilterKey, string>>;
export const SORTS = ["popular", "price_asc", "price_desc", "discount", "newest"] as const;
export type Sort = (typeof SORTS)[number];

const EVENT = "ts:catalog-query";

/** Ссылки со старыми именами фильтров (?filterBrand=…) продолжают работать. */
const LEGACY: Record<string, FilterKey> = {
  filterBrand: "brand",
  filterMinPrice: "minPrice",
  filterMaxPrice: "maxPrice",
  filterInStock: "stock",
  filterOnSale: "discount",
};
const LEGACY_SORT: Record<string, Sort> = { date: "newest", asc: "price_asc", desc: "price_desc" };

const subscribe = (notify: () => void) => {
  window.addEventListener("popstate", notify);
  window.addEventListener(EVENT, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(EVENT, notify);
  };
};

/**
 * Фильтры живут в адресе. Читаем location сами, а не через useSearchParams:
 * тот выключает серверный рендер раздела, и товаров не было бы в HTML.
 */
export function useCatalogFilters() {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );

  const { filters, sort } = useMemo(() => {
    const params = new URLSearchParams(search);
    const next: Filters = {};
    for (const [old, key] of Object.entries(LEGACY)) {
      const value = params.get(old);
      if (value) next[key] = value;
    }
    for (const key of FILTER_KEYS) {
      const value = params.get(key);
      if (value) next[key] = value;
    }
    const raw = params.get("sort") ?? "";
    const legacy = LEGACY_SORT[params.get("filterSort") ?? ""];
    return {
      filters: next,
      sort: (SORTS as readonly string[]).includes(raw) ? (raw as Sort) : (legacy ?? "popular"),
    };
  }, [search]);

  const update = useCallback((patch: Partial<Record<FilterKey | "sort", string | undefined>>) => {
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(patch)) {
      for (const [old, name] of Object.entries(LEGACY)) if (name === key) params.delete(old);
      if (key === "sort") params.delete("filterSort");
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  const reset = useCallback(
    () => update(Object.fromEntries(FILTER_KEYS.map((key) => [key, undefined]))),
    [update],
  );

  return { filters, sort, update, reset };
}

export const splitValues = (value?: string) => (value ? value.split(",").filter(Boolean) : []);

/** Условия раздела + выбор посетителя → параметры API. */
export const toApiParams = (
  base: StorefrontCatalogParams,
  filters: Filters,
  sort: Sort,
): StorefrontCatalogParams => ({ ...base, ...filters, sort });
