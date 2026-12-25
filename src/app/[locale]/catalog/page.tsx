import type { Metadata } from "next";
import AppLayout from "@component/layout/layout-1";
import CatalogView from "@component/catalog/CatalogView";
import { getCatalogChips, getCatalogFirstPage } from "@component/catalog/catalogData";
import styles from "@component/catalog/Catalog.module.css";
import Breadcrumbs from "@component/seo/Breadcrumbs";
import { getTranslations } from "next-intl/server";

type CatalogRootPageProps = {
  params: Promise<{ locale: string }>;
};

import { OG_IMAGES, SITE_URL } from "@lib/siteUrl";

export const revalidate = 60;

export async function generateMetadata({ params }: CatalogRootPageProps): Promise<Metadata> {
  const { locale } = await params;
  const url = `${SITE_URL}/${locale}/catalog`;
  const title = locale === "en" ? "Catalog" : "Каталог";
  const description =
    locale === "en"
      ? "Full catalog of electronics: laptops, printers, PCs and accessories in Bishkek. Warranty, installment, delivery. TomStore."
      : "Полный каталог электроники: ноутбуки, принтеры, ПК и аксессуары в Бишкеке. Гарантия, рассрочка, доставка. TomStore.";

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ru: `${SITE_URL}/ru/catalog`,
        en: `${SITE_URL}/en/catalog`,
        ky: `${SITE_URL}/ky/catalog`,
        "x-default": `${SITE_URL}/ru/catalog`,
      },
    },
    openGraph: { title, description, url, type: "website", images: OG_IMAGES },
  };
}

export default async function CatalogRootPage({ params }: CatalogRootPageProps) {
  const { locale } = await params;

  const t = await getTranslations({ locale });
  const [initialPage, chips] = await Promise.all([
    getCatalogFirstPage({}),
    getCatalogChips("/catalog", (key) => t(key as never)),
  ]);
  const homeLabel = locale === "en" ? "Home" : locale === "ky" ? "Башкы бет" : "Главная";
  const catalogLabel = locale === "en" ? "Catalog" : "Каталог";

  return (
    <AppLayout>
      <main className={styles.page}>
        <Breadcrumbs items={[{ label: homeLabel, href: "/" }, { label: catalogLabel }]} locale={locale} />
        <CatalogView title={catalogLabel} base={{}} initialPage={initialPage} chips={chips} />
      </main>
    </AppLayout>
  );
}
