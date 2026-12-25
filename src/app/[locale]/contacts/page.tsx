import type { Metadata } from "next";
import ContactsPageClient from "./ContactsPageClient";
import { OG_IMAGES, SITE_URL } from "@lib/siteUrl";
import { pageTitle } from "@lib/seoMetadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === "en";
  const isKy = locale === "ky";
  const url = `${SITE_URL}/${locale}/contacts`;

  const title = isEn
    ? "Contacts — TomStore Bishkek"
    : isKy
    ? "Байланыш — TomStore Бишкек"
    : "Контакты — TomStore Бишкек";

  const description = isEn
    ? "TomStore contacts: phone +996 508 724 365, WhatsApp, Instagram @tomstore.kg. Address: Kalyk Akiev 66, Vesna Mall, 3rd floor, C47, Bishkek. Open every day, no days off, 10:00–20:00."
    : isKy
    ? "TomStore байланышы: телефон +996 508 724 365, WhatsApp, Instagram @tomstore.kg. Дарек: Калык Акиев 66, ТЦ Весна, 3-кабат, С47, Бишкек. Иш убактысы: күн сайын, дем алыш күнсүз, 10:00–20:00."
    : "Контакты TomStore: телефон +996 508 724 365, WhatsApp, Instagram @tomstore.kg. Адрес: Калык Акиев 66, ТЦ Весна, 3-й этаж, С47, Бишкек. Работаем ежедневно, без выходных, 10:00–20:00.";

  return {
    title: pageTitle(title),
    description,
    alternates: {
      canonical: url,
      languages: {
        ru: `${SITE_URL}/ru/contacts`,
        en: `${SITE_URL}/en/contacts`,
        ky: `${SITE_URL}/ky/contacts`,
        "x-default": `${SITE_URL}/ru/contacts`,
      },
    },
    openGraph: { title, description, url, type: "website", images: OG_IMAGES },
  };
}

export default async function ContactsPage({ params }: Props) {
  const { locale } = await params;
  return (
    <>
      {/* OrganizationJsonLd теперь рендерится глобально в корневом app/layout.tsx */}
      <ContactsPageClient locale={locale} />
    </>
  );
}
