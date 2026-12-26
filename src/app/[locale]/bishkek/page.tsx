import type { Metadata } from "next";
import AppLayout from "@component/layout/main-layout";
import Box from "@component/Box";
import Grid from "@component/grid/Grid";
import { H1, H2, H3 } from "@component/Typography";
import Breadcrumbs from "@component/seo/Breadcrumbs";
import Link from "next/link";
import { OG_IMAGES, SITE_URL } from "@lib/siteUrl";
import { pageTitle } from "@lib/seoMetadata";
import { GEO_CATEGORIES } from "@data/geo";
import { getNationalCityPage } from "@data/nationalSeo";
import { CityHero, BadgeRow, Badge, CategoryCard, SeoBox, FaqItem } from "./styles";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = getNationalCityPage("bishkek")!;
  const url = `${SITE_URL}/${locale}/bishkek`;
  const title = locale === "en" ? page.titleEn : page.titleRu;
  const description = locale === "en" ? page.descriptionEn : page.descriptionRu;

  return {
    title: pageTitle(title),
    description,
    alternates: {
      canonical: url,
      languages: {
        ru: `${SITE_URL}/ru/bishkek`,
        en: `${SITE_URL}/en/bishkek`,
        ky: `${SITE_URL}/ky/bishkek`,
        "x-default": `${SITE_URL}/ru/bishkek`,
      },
    },
    openGraph: { title, description, url, type: "website", images: OG_IMAGES },
  };
}

// ─── Styled components ────────────────────────────────────────────────────────

export default async function BishkekPage({ params }: Props) {
  const { locale } = await params;
  const page = getNationalCityPage("bishkek")!;
  const isEn = locale === "en";
  const isKy = locale === "ky";

  const homeLabel = isEn ? "Home" : isKy ? "Башкы бет" : "Главная";
  const h1 = isEn ? page.h1En : page.h1Ru;
  const lead = isEn ? page.leadEn : page.leadRu;
  const seoText = isEn ? page.seoTextEn : page.seoTextRu;
  const faqItems = isEn ? page.faqEn : page.faqRu;
  const nearbyLinks = page.nearbyLinks;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: h1,
    description: lead,
    url: `${SITE_URL}/${locale}/bishkek`,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeLabel, item: `${SITE_URL}/${locale}` },
        { "@type": "ListItem", position: 2, name: isEn ? "Kyrgyzstan" : "Кыргызстан", item: `${SITE_URL}/${locale}/kyrgyzstan` },
        { "@type": "ListItem", position: 3, name: isEn ? "Bishkek" : "Бишкек" },
      ],
    },
  };

  return (
    <AppLayout>
      {/* OrganizationJsonLd теперь рендерится глобально в корневом app/layout.tsx */}
      <Box pt="20px" pb="60px">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

        <Breadcrumbs
          items={[
            { label: homeLabel, href: "/" },
            { label: isEn ? "Kyrgyzstan" : "Кыргызстан", href: "/kyrgyzstan" },
            { label: isEn ? "Bishkek" : "Бишкек" },
          ]}
          locale={locale}
        />

        <CityHero>
          <H1 fontSize="27px">{h1}</H1>
          <p>{lead}</p>
          <BadgeRow>
            <Badge>🏙️ {isEn ? "Capital of Kyrgyzstan" : "Столица Кыргызстана"}</Badge>
            <Badge>👥 {isEn ? "1,100,000 residents" : "1 100 000 жителей"}</Badge>
            <Badge>🚚 {isEn ? "Delivery: 1 day" : "Доставка: 1 день"}</Badge>
            <Badge>✅ {isEn ? "Official warranty" : "Гарантия"}</Badge>
            <Badge>💳 {isEn ? "Installment 3–12 months" : "Рассрочка 3–12 мес."}</Badge>
            <Badge>📍 {isEn ? "Kalyk Akiev 66, Vesna Mall, 3rd floor, C47" : "ул. Калык Акиева 66, ТЦ Весна, 3-й этаж, С47"}</Badge>
          </BadgeRow>
        </CityHero>

        {/* Categories */}
        <H2 fontSize="20px" mb="1.25rem">
          {isEn ? "Electronics Categories in Bishkek" : "Категории электроники в Бишкеке"}
        </H2>
        <Grid container spacing={3} mb="2.5rem">
          {GEO_CATEGORIES.map((cat) => {
            const name = isEn ? cat.nameEn : isKy ? cat.nameKy : cat.nameRu;
            return (
              <Grid item lg={2} sm={4} xs={6} key={cat.slug}>
                <CategoryCard as={Link} href={`/${locale}/${cat.slug}/bishkek`}>
                  <div className="icon">{cat.icon}</div>
                  <div className="name">{name}</div>
                </CategoryCard>
              </Grid>
            );
          })}
        </Grid>

        {/* SEO text */}
        <SeoBox>
          {seoText.map((para, i) => <p key={i}>{para}</p>)}
        </SeoBox>

        {/* FAQ */}
        <H2 fontSize="20px" mb="1.25rem">
          {isEn ? "Frequently Asked Questions" : "Частые вопросы"}
        </H2>
        <Box mb="2.5rem">
          {faqItems.map((item, i) => (
            <FaqItem key={i}>
              <summary>{item.q}</summary>
              <div className="answer">{item.a}</div>
            </FaqItem>
          ))}
        </Box>

        {/* Nearby links */}
        <H3 fontSize="15px" mb="0.75rem" color="text.muted">
          {isEn ? "Explore by category" : "Смотреть по категориям"}
        </H3>
        <Box display="flex" flexWrap="wrap" style={{ gap: "0.5rem" }} mb="2rem">
          {nearbyLinks.map((link) => (
            <Link
              key={link.href}
              href={`/${locale}${link.href}`}
              style={{ fontSize: 13, color: "var(--link)", textDecoration: "none", background: "var(--action-soft)", borderRadius: 12, padding: "4px 12px" }}
            >
              {isEn ? link.nameEn : link.nameRu}
            </Link>
          ))}
          <Link
            href={`/${locale}/kyrgyzstan`}
            style={{ fontSize: 13, color: "var(--link)", textDecoration: "none", background: "var(--action-soft)", borderRadius: 12, padding: "4px 12px" }}
          >
            {isEn ? "All of Kyrgyzstan" : "Весь Кыргызстан"}
          </Link>
        </Box>
      </Box>
    </AppLayout>
  );
}
