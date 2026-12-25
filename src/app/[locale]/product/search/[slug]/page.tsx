import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import CatalogView from "@component/catalog/CatalogView";
import { getCatalogFirstPage } from "@component/catalog/catalogData";
import styles from "@component/catalog/Catalog.module.css";
import { buildFallbackMetadata } from "@lib/seoMetadata";

interface Props {
  params: Promise<{ locale?: string; slug: string }>;
  searchParams: Promise<{ type?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ locale = "ru", slug }, { type }] = await Promise.all([params, searchParams]);
  const query = decodeURIComponent(slug);
  const isCategory = type === "category";
  const title = isCategory ? `${query} — каталог TomStore` : `${query} — поиск TomStore`;
  const description = isCategory
    ? `Каталог ${query} в TomStore. Электроника с доставкой по Кыргызстану, гарантией и рассрочкой.`
    : `Результаты поиска TomStore по запросу ${query}. Ноутбуки, принтеры, ПК, мониторы и другая электроника с доставкой по Кыргызстану.`;

  return buildFallbackMetadata({
    locale,
    path: `/product/search/${slug}`,
    title,
    description,
  });
}

export default async function ProductSearchResult({ params, searchParams }: Props) {
  const [{ slug, locale = "ru" }, { type }] = await Promise.all([params, searchParams]);
  const query = decodeURIComponent(slug);
  // Старые ссылки ?type=category ведут на категорию CRM.
  const base = type === "category" ? { category: query } : { q: query };
  const [t, initialPage] = await Promise.all([
    getTranslations({ locale, namespace: "catalogPage" }),
    getCatalogFirstPage(base),
  ]);

  return (
    <main className={styles.page}>
      <CatalogView
        key={slug}
        title={type === "category" ? query : t("searchTitle", { q: query })}
        base={base}
        initialPage={initialPage}
      />
    </main>
  );
}
