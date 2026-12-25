import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import AppLayout from "@component/layout/layout-1";
import HomePage from "@sections/home/HomePage";
import WebSiteJsonLd from "@component/seo/WebSiteJsonLd";
import { OG_IMAGES, SITE_URL } from "@lib/siteUrl";
import { pageTitle } from "@lib/seoMetadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LocaleLayout" });
  const title = t("title");
  const description = t("description");
  const url = `${SITE_URL}/${locale}`;

  return {
    title: pageTitle(title),
    description,
    alternates: {
      canonical: url,
      languages: {
        ru: `${SITE_URL}/ru`,
        en: `${SITE_URL}/en`,
        ky: `${SITE_URL}/ky`,
        "x-default": `${SITE_URL}/ru`,
      },
    },
    openGraph: {
      images: OG_IMAGES,
      title,
      description,
      url,
    },
    twitter: {
      title,
      description,
    },
  };
}

export const revalidate = 60;

export default async function Home({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AppLayout>
      {/* OrganizationJsonLd теперь рендерится глобально в корневом app/layout.tsx */}
      <WebSiteJsonLd />
      <HomePage />
    </AppLayout>
  );
}
