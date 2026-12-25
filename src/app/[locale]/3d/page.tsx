import type { Metadata } from "next";
import { type Locale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import AppLayout from "@component/layout/layout-1";
import { CatalogBranchPriceSync } from "@component/branch/BranchPriceSync";
import styles from "@component/catalog/Catalog.module.css";
import Hall from "@component/hall/Hall";
import { HALL_ZONES, pickForHall, zoneParams } from "@component/hall/zones";
import Breadcrumbs from "@component/seo/Breadcrumbs";
import { OG_IMAGES, SITE_URL } from "@lib/siteUrl";
import { pageTitle } from "@lib/seoMetadata";
import { getSafeProducts } from "@utils/__api__/storefront";

export const revalidate = 60;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "hall" });
  const url = `${SITE_URL}/${locale}/3d`;
  const title = t("metaTitle");
  const description = t("metaDescription");
  return {
    title: pageTitle(title),
    description,
    alternates: {
      canonical: url,
      languages: {
        ru: `${SITE_URL}/ru/3d`,
        en: `${SITE_URL}/en/3d`,
        ky: `${SITE_URL}/ky/3d`,
        "x-default": `${SITE_URL}/ru/3d`,
      },
    },
    openGraph: { title, description, url, type: "website", images: OG_IMAGES },
  };
}

export default async function HallPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "hall" });
  const loaded = await Promise.all(
    HALL_ZONES.map(async ({ key, model, href, params: query, kinds }) => ({
      key,
      model,
      href,
      products: pickForHall(await getSafeProducts(zoneParams(query)), kinds),
    })),
  );
  const zones = loaded.filter((zone, i) => zone.products.length > 0 || HALL_ZONES[i].always);
  const homeLabel = locale === "en" ? "Home" : locale === "ky" ? "Башкы бет" : "Главная";

  return (
    <AppLayout>
      <main className={styles.page}>
        {HALL_ZONES.map((zone) => (
          <CatalogBranchPriceSync key={zone.key} params={zoneParams(zone.params)} />
        ))}
        <Breadcrumbs items={[{ label: homeLabel, href: "/" }, { label: t("title") }]} locale={locale} />
        {/* Тексты зала нужны только здесь — в общих их нет. */}
        <NextIntlClientProvider locale={locale as Locale} messages={await getMessages({ locale: locale as Locale })}>
          <Hall zones={zones} />
        </NextIntlClientProvider>
      </main>
    </AppLayout>
  );
}
