import type { Metadata } from "next";
import AppLayout from "@component/layout/layout-1";
import CatalogView from "@component/catalog/CatalogView";
import { getCatalogChips, getCatalogFirstPage } from "@component/catalog/catalogData";
import styles from "@component/catalog/Catalog.module.css";
import { CATALOG_TARGETS } from "@data/catalogTargets";
import type { StorefrontCatalogParams } from "@utils/__api__/storefront";
import Breadcrumbs from "@component/seo/Breadcrumbs";
import CategorySeo from "@component/seo/CategorySeo";
import navigations from "@data/navigations";
import localizeNavigations from "@utils/localizeNavigations";
import { buildCatalogBreadcrumbs } from "@utils/buildCatalogBreadcrumbs";
import { ALL_STORES, getCategories } from "@utils/__api__/storefront";
import type Category from "@models/category.model";
import { getTranslations } from "next-intl/server";

import { OG_IMAGES, SITE_URL } from "@lib/siteUrl";

export const revalidate = 60;

type CatalogPageProps = {
  params: Promise<{ locale: string; slug: string[] }>;
};

// Пререндер топ-категорий из навигации: страницы отдаются из ISR-кэша,
// а не рендерятся на лету с ожиданием бэкенда на каждый запрос.
// Остальные (фильтры/гео/бренды) остаются динамическими (dynamicParams=true по умолчанию).
export function generateStaticParams(): Array<{ slug: string[] }> {
  const slugSet = new Set<string>();
  for (const nav of navigations) {
    if (nav.href?.startsWith("/catalog/")) slugSet.add(nav.href.slice("/catalog/".length));
    for (const cat of nav.menuData?.categories || []) {
      if (cat.href?.startsWith("/catalog/")) slugSet.add(cat.href.slice("/catalog/".length));
      for (const sub of cat.subCategories || []) {
        if (sub.href?.startsWith("/catalog/")) slugSet.add(sub.href.slice("/catalog/".length));
      }
    }
  }
  return Array.from(slugSet).map((path) => ({ slug: path.split("/") }));
}

const normalizeCatalogSegment = (segment: string) =>
  safeDecodeURIComponent(segment)
    .replace(/[-_]+/g, " ")
    .trim();

const normalizeCatalogPath = (segments: string[]) => `/catalog/${segments.join("/")}`;

const flattenLocalizedCatalogLinks = (
  items: ReturnType<typeof localizeNavigations>,
) => {
  const links: Array<{ href: string; title: string }> = [];

  for (const item of items) {
    links.push({ href: item.href, title: item.title });

    for (const group of item.menuData?.categories || []) {
      links.push({ href: group.href, title: group.title });

      for (const subCategory of group.subCategories || []) {
        links.push({ href: subCategory.href, title: subCategory.title });
      }
    }
  }

  return links;
};

const getLocalizedCatalogTitle = async (locale: string, path: string) => {
  const t = await getTranslations({ locale });
  const localizedNavigations = localizeNavigations(navigations, t);
  const links = flattenLocalizedCatalogLinks(localizedNavigations);

  return links.find((link) => link.href === path)?.title;
};

const resolveCatalogQuery = async (locale: string, segments: string[]) => {
  const path = normalizeCatalogPath(segments);
  const lastSegment = segments.at(-1) || "";
  // Адрес самой категории CRM (/catalog/monitory) — её имя, а не слаг.
  const crmCategory = CATALOG_TARGETS[path]
    ? undefined
    : (await getCategories(ALL_STORES).catch((): Category[] => [])).find((c) => c.slug === safeDecodeURIComponent(lastSegment));
  const segmentQuery = crmCategory?.name ?? normalizeCatalogSegment(lastSegment);

  // Get the title in the user's locale for display
  const [currentLocaleTitle, ruTitle] = await Promise.all([
    getLocalizedCatalogTitle(locale, path),
    // Always get the RU title for the API category filter (backend stores categories in Russian)
    getLocalizedCatalogTitle("ru", path),
  ]);

  // Use the RU category name if found (API understands it), otherwise fall back to the decoded segment
  const apiCategorySlug = ruTitle || safeDecodeURIComponent(lastSegment).trim();

  return {
    displayQuery: currentLocaleTitle || segmentQuery,
    candidates: [currentLocaleTitle || segmentQuery],
    categorySlug: apiCategorySlug,
  };
};

const normalizeCatalogQuery = (segments: string[]) => {
  const lastSegment = segments.at(-1) || "";
  return safeDecodeURIComponent(lastSegment)
    .replace(/[-_]+/g, " ")
    .trim();
};

const safeDecodeURIComponent = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};


export async function generateMetadata({ params }: CatalogPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const { displayQuery } = await resolveCatalogQuery(locale, slug);
  const path = normalizeCatalogPath(slug);
  const url = `${SITE_URL}/${locale}${path}`;
  // Без суффикса «| TomStore» — его добавит шаблон title из layout (%s | TomStore),
  // иначе суффикс задвоится.
  const title = displayQuery
    ? locale === "en"
      ? `${displayQuery} — Buy in Bishkek`
      : `${displayQuery} — купить в Бишкеке`
    : "TomStore";
  const description =
    locale === "en"
      ? `${displayQuery} at the best prices in Bishkek. Warranty, installment, delivery. TomStore.`
      : `${displayQuery} по лучшим ценам в Бишкеке. Гарантия, рассрочка, доставка. TomStore.`;

  return {
    // Используем собранный выше SEO-title с гео-ключом «купить в Бишкеке»,
    // а не голое имя категории (раньше здесь по ошибке стоял displayQuery).
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ru: `${SITE_URL}/ru${path}`,
        en: `${SITE_URL}/en${path}`,
        ky: `${SITE_URL}/ky${path}`,
        "x-default": `${SITE_URL}/ru${path}`,
      },
    },
    openGraph: {
      images: OG_IMAGES,
      title,
      description,
      url,
      type: "website",
    },
  };
}

export default async function CatalogPage({ params }: CatalogPageProps) {
  const { locale, slug } = await params;
  const fallbackQuery = normalizeCatalogQuery(slug);
  const { displayQuery, categorySlug, candidates } = await resolveCatalogQuery(locale, slug);
  // Адреса меню → категории CRM (иначе разделы пустые).
  const target = CATALOG_TARGETS[normalizeCatalogPath(slug)];
  const catalogParams: StorefrontCatalogParams = target ?? (categorySlug
    ? { category: categorySlug }
    : candidates[0]
      ? { q: candidates[0] }
      : { q: fallbackQuery });
  const path = normalizeCatalogPath(slug);
  const t = await getTranslations({ locale });
  const translate = (key: string) => t(key as never);
  const [initialPage, chips] = await Promise.all([
    getCatalogFirstPage(catalogParams),
    getCatalogChips(path, translate),
  ]);
  const title = displayQuery || fallbackQuery;
  const homeLabel = locale === "en" ? "Home" : locale === "ky" ? "Башкы бет" : "Главная";
  const breadcrumbs = buildCatalogBreadcrumbs(slug, homeLabel, translate);
  breadcrumbs[breadcrumbs.length - 1].label = title;

  return (
    <AppLayout>
      <main className={styles.page}>
        <Breadcrumbs items={breadcrumbs} locale={locale} />
        <CatalogView key={path} title={title} base={catalogParams} initialPage={initialPage} chips={chips} />
        <CategorySeo catalogPath={path} locale={locale} />
      </main>
    </AppLayout>
  );
}
