"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { IconAdjustmentsHorizontal, IconBrandWhatsapp, IconSparkles, IconX } from "@tabler/icons-react";
import IntentLink from "@component/IntentLink";
import BranchPicker from "@component/branch/BranchPicker";
import ProductCard from "@component/product-card";
import { useBranch } from "@context/BranchContext";
import { useNavCounts } from "@hook/useNavCounts";
import { useStoreContacts } from "@hook/useStoreContacts";
import { useSpecs } from "@hook/useSpecs";
import { openChat } from "@utils/openChat";
import {
  storefrontCategoriesQueryOptions,
  storefrontInfiniteCatalogQueryOptions,
  type StorefrontCatalogParams,
  type StorefrontInfinitePage,
} from "@utils/__api__/storefront";
import FilterPanel from "./FilterPanel";
import {
  SORTS,
  splitValues,
  toApiParams,
  useCatalogFilters,
  type FilterKey,
  type Filters,
} from "./useCatalogFilters";
import styles from "./Catalog.module.css";

export type CatalogChip = {
  href: string;
  label: string;
  /** Товаров в основном магазине; в другом считаем заново. */
  count: number;
  active?: boolean;
  /** Чип-категория CRM: её слаг. */
  category?: string;
  /** Чип-подборка: раздел меню и сколько в нём товаров. */
  section?: string;
  sectionCount?: number;
};

const MAX_CHIPS = 14;

/** Чипы выбранного магазина: без пустых и без повторяющих весь раздел. */
function useStoreChips(chips: CatalogChip[]): CatalogChip[] {
  const { branchParam } = useBranch();
  const counts = useNavCounts(!!branchParam && chips.length > 0);
  const byCategory = chips.some((chip) => chip.category);
  const { data: categories } = useQuery({
    ...storefrontCategoriesQueryOptions(branchParam),
    enabled: !!branchParam && byCategory,
  });
  const own = !branchParam
    ? chips
    : chips.map((chip) => ({
        ...chip,
        count: chip.category
          ? (categories?.find((c) => c.slug === chip.category)?.totalProducts ?? 0)
          : (counts?.[chip.href] ?? 0),
        sectionCount: chip.section ? counts?.[chip.section] : undefined,
      }));
  const shown = own.filter((chip) => (chip.active && !chip.category) || (chip.count > 0 && chip.count !== chip.sectionCount));
  return (byCategory ? shown.sort((a, b) => b.count - a.count) : shown).slice(0, MAX_CHIPS);
}

type Props = {
  title: string;
  /** Условия раздела (категория, вид техники, поиск). */
  base: StorefrontCatalogParams;
  /** Первая страница с сервера — она же в HTML. */
  initialPage: StorefrontInfinitePage | null;
  chips?: CatalogChip[];
};

const BRAND_PARAM = "brand";
const fmt = (n: string) => n.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");

export default function CatalogView({ title, base, initialPage, chips = [] }: Props) {
  const t = useTranslations("catalogPage");
  const home = useTranslations("homePage");
  const { valueLabel, nameLabel } = useSpecs();
  const { branchParam, resolved } = useBranch();
  const { filters, sort, update, reset } = useCatalogFilters();
  const sheet = useRef<HTMLDialogElement>(null);
  const storeChips = useStoreChips(chips);
  const store = useStoreContacts();

  const untouched = !Object.keys(filters).length && sort === "popular";
  const query = useInfiniteQuery({
    ...storefrontInfiniteCatalogQueryOptions({ ...toApiParams(base, filters, sort), branch: branchParam }),
    enabled: resolved,
    initialData:
      untouched && !branchParam && initialPage ? { pages: [initialPage], pageParams: [1] } : undefined,
    placeholderData: (prev) => prev ?? (initialPage ? { pages: [initialPage], pageParams: [1] } : undefined),
  });

  const pages = query.data?.pages ?? [];
  const products = pages.flatMap((page) => page.items);
  const total = pages[0]?.total ?? 0;
  const data = pages[0]?.filters;
  // Условие раздела («Цветные принтеры») видно отмеченным в фильтре.
  const sectionFilters = Object.fromEntries(
    Object.entries(base)
      .filter(([key, value]) => value !== undefined && !["category", "q", "label", "kind"].includes(key))
      .map(([key, value]) => [key, key === BRAND_PARAM ? String(value).toLowerCase() : String(value)]),
  ) as Filters;
  const selected: Filters = { ...sectionFilters, ...filters };

  const applied: Array<{ key: FilterKey; value: string; label: string }> = [];
  for (const [key, raw] of Object.entries(filters) as Array<[FilterKey, string]>) {
    if (key === "stock") applied.push({ key, value: raw, label: t("inStock") });
    else if (key === "discount") applied.push({ key, value: raw, label: t("discount") });
    else if (key === "minPrice") applied.push({ key, value: raw, label: t("over", { v: fmt(raw) }) });
    else if (key === "maxPrice") applied.push({ key, value: raw, label: t("upTo", { v: fmt(raw) }) });
    else
      for (const value of splitValues(raw))
        applied.push({
          key,
          value,
          label:
            key === "brand"
              ? (data?.brands.find((b) => b.slug === value)?.name ?? value)
              : value === "yes"
                ? nameLabel(key)
                : valueLabel(key, value),
        });
  }
  const removeFilter = (key: FilterKey, value: string) =>
    update({ [key]: splitValues(filters[key]).filter((v) => v !== value).join(",") || undefined });

  const sorts = SORTS.filter((s) => s !== "discount" || !!data?.discountCount || sort === "discount");
  const loading = query.isPlaceholderData && query.isFetching;

  return (
    <div className={styles.root}>
      <header className={styles.head}>
        <h1>{title}</h1>
        <span aria-live="polite">{home("count", { count: total })}</span>
        <div className={styles.store}>
          <BranchPicker />
        </div>
      </header>

      {storeChips.length > 0 && (
        <nav className={styles.chips} aria-label={t("sections")}>
          {storeChips.map((chip) => (
            <IntentLink
              key={chip.href}
              href={chip.href}
              className={styles.chip}
              aria-current={chip.active ? "page" : undefined}
            >
              {chip.label} <em>{chip.count}</em>
            </IntentLink>
          ))}
        </nav>
      )}

      <div className={styles.layout}>
        <aside className={styles.sidebar} aria-label={t("filters")}>
          <FilterPanel data={data} selected={selected} locked={sectionFilters} onChange={update} />
        </aside>

        <section className={styles.results} aria-labelledby="catalog-products">
          <h2 id="catalog-products" className={styles.srOnly}>
            {t("products")}
          </h2>
          <div className={styles.toolbar}>
            <button type="button" className={styles.filterButton} onClick={() => sheet.current?.showModal()}>
              <IconAdjustmentsHorizontal size={20} aria-hidden />
              {t("filters")}
              {applied.length > 0 && <em>{applied.length}</em>}
            </button>
            <label className={styles.sort}>
              <span>{t("sort")}</span>
              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value === "popular" ? undefined : e.target.value })}
              >
                {sorts.map((value) => (
                  <option key={value} value={value}>
                    {t(value === "discount" ? "discountSort" : value)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {applied.length > 0 && (
            <div className={styles.applied}>
              {applied.map(({ key, value, label }) => (
                <button
                  key={`${key}-${value}`}
                  type="button"
                  aria-label={t("remove", { name: label })}
                  onClick={() => removeFilter(key, value)}
                >
                  {label}
                  <IconX size={16} aria-hidden />
                </button>
              ))}
              <button type="button" className={styles.textButton} onClick={reset}>
                {t("reset")}
              </button>
            </div>
          )}

          {data?.similar && products.length > 0 && (
            <p className={styles.similar} role="status">
              {t("similar")}
            </p>
          )}

          {query.isError && !products.length ? (
            <div className={styles.empty} role="alert">
              <h2>{t("error")}</h2>
              <button type="button" className={styles.primary} onClick={() => query.refetch()}>
                {t("retry")}
              </button>
            </div>
          ) : products.length ? (
            <div className={styles.grid} aria-busy={loading}>
              {products.map((product, i) => (
                <ProductCard key={product.id} product={product} priority={i < 2} />
              ))}
            </div>
          ) : (
            !query.isFetching && (
              <div className={styles.empty}>
                <h2>{t("empty")}</h2>
                <p>{t("emptyText")}</p>
                {applied.length > 0 && (
                  <button type="button" className={styles.primary} onClick={reset}>
                    {t("reset")}
                  </button>
                )}
              </div>
            )
          )}

          {query.hasNextPage && (
            <button
              type="button"
              className={styles.more}
              disabled={query.isFetchingNextPage}
              onClick={() => query.fetchNextPage()}
            >
              {t("loadMore")}
            </button>
          )}

          <div className={styles.askBlock}>
            <div>
              <h2>{t("notFound")}</h2>
              <p>{t("notFoundText")}</p>
            </div>
            <button type="button" className={styles.primary} onClick={openChat}>
              <IconSparkles size={20} aria-hidden />
              {t("ask")}
            </button>
            <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer">
              <IconBrandWhatsapp size={20} aria-hidden />
              WhatsApp
            </a>
          </div>
        </section>
      </div>

      <dialog
        ref={sheet}
        className={styles.sheet}
        aria-label={t("filters")}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className={styles.sheetInner}>
          <div className={styles.sheetHead}>
            <b>{t("filters")}</b>
            {applied.length > 0 && (
              <button type="button" className={styles.textButton} onClick={reset}>
                {t("reset")}
              </button>
            )}
            <button type="button" className={styles.close} aria-label={t("close")} onClick={() => sheet.current?.close()}>
              <IconX size={22} />
            </button>
          </div>
          <div className={styles.sheetBody}>
            <FilterPanel data={data} selected={selected} locked={sectionFilters} onChange={update} />
          </div>
          <div className={styles.sheetFoot}>
            <button type="button" className={styles.primary} onClick={() => sheet.current?.close()}>
              {t("show", { count: total })}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
