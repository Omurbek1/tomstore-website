import { CATALOG_TARGETS } from "@data/catalogTargets";
import navigations from "@data/navigations";
import type Category from "@models/category.model";
import { getNavCounts } from "@lib/navCounts";
import {
  getCategories,
  getSafeStorefrontCatalog,
  mapStorefrontProduct,
  type StorefrontCatalogParams,
  type StorefrontInfinitePage,
} from "@utils/__api__/storefront";
import type { CatalogChip } from "./CatalogView";

/** Первая страница раздела для серверного рендера. null — бэкенд не ответил. */
export const getCatalogFirstPage = async (base: StorefrontCatalogParams): Promise<StorefrontInfinitePage | null> => {
  const catalog = await getSafeStorefrontCatalog({ ...base, pageSize: 24, sort: "popular" });
  if (!catalog) return null;
  return {
    items: catalog.items.map(mapStorefrontProduct),
    nextPage: catalog.page < catalog.totalPages ? catalog.page + 1 : undefined,
    total: catalog.total,
    totalPages: catalog.totalPages,
    filters: catalog.filters,
  };
};

/** Адрес меню, который показывает ровно эту категорию CRM (/catalog/laptops). */
export const menuPath = (slug: string) =>
  Object.keys(CATALOG_TARGETS).find((path) => {
    const target = CATALOG_TARGETS[path];
    return target.category === slug && Object.keys(target).length === 1;
  }) ?? `/catalog/${slug}`;

/**
 * Чипы подразделов: у раздела меню — его подборки, иначе категории CRM; бренды
 * не берём, они есть в фильтре. Отдаём все с числом товаров основного магазина:
 * пустые прячет CatalogView, потому что в другом магазине пусты другие.
 */
export const getCatalogChips = async (path: string, t: (key: string) => string): Promise<CatalogChip[]> => {
  const section = navigations.find((nav) => path === nav.href || path.startsWith(`${nav.href}/`));
  const links = (section?.menuData?.categories ?? [])
    .flatMap((group) => [group, ...(group.subCategories ?? [])])
    .filter((link) => !link.titleKey.startsWith("brand.") && link.href.startsWith("/catalog/"));

  if (section && links.length) {
    const unique = [...new Map(links.map((link) => [link.href, link])).values()];
    const counts = await getNavCounts([section.href, ...unique.map((link) => link.href)]);
    const total = counts[section.href] ?? 0;
    return unique
      .filter(({ href }) => href !== section.href)
      .map(({ href, titleKey }) => ({
        href,
        label: t(titleKey),
        count: counts[href] ?? 0,
        active: href === path,
        section: section.href,
        sectionCount: total,
      }));
  }

  const categories = await getCategories().catch((): Category[] => []);
  return categories.map((category) => {
    const href = menuPath(category.slug);
    return {
      href,
      label: category.name,
      count: category.totalProducts ?? 0,
      active: href === path || path === `/catalog/${category.slug}`,
      category: category.slug,
    };
  });
};
