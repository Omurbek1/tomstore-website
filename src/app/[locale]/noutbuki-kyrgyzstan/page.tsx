import type { Metadata } from "next";
import AppLayout from "@component/layout/main-layout";
import Box from "@component/Box";
import Grid from "@component/grid/Grid";
import { H1, H2, H3 } from "@component/Typography";
import Breadcrumbs from "@component/seo/Breadcrumbs";
import Link from "next/link";
import { OG_IMAGES, SITE_URL } from "@lib/siteUrl";
import { pageTitle } from "@lib/seoMetadata";
import { ALL_REGIONS, MAJOR_CITIES } from "@data/geo";
import { getNationalCategoryPage } from "@data/nationalSeo";
import { getSafeStorefrontCatalog, mapStorefrontProduct } from "@utils/__api__/storefront";
import BranchPriceText from "@component/branch/BranchPriceText";
import { CatalogBranchPriceSync } from "@component/branch/BranchPriceSync";
import { NatHero, BadgeRow, Badge, ProductGrid, SeoBox, FaqItem } from "./styles";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = getNationalCategoryPage("noutbuki-kyrgyzstan")!;
  const url = `${SITE_URL}/${locale}/noutbuki-kyrgyzstan`;
  const title = locale === "en" ? page.titleEn : page.titleRu;
  const description = locale === "en" ? page.descriptionEn : page.descriptionRu;

  return {
    title: pageTitle(title),
    description,
    alternates: {
      canonical: url,
      languages: {
        ru: `${SITE_URL}/ru/noutbuki-kyrgyzstan`,
        en: `${SITE_URL}/en/noutbuki-kyrgyzstan`,
        ky: `${SITE_URL}/ky/noutbuki-kyrgyzstan`,
        "x-default": `${SITE_URL}/ru/noutbuki-kyrgyzstan`,
      },
    },
    openGraph: { title, description, url, type: "website", images: OG_IMAGES },
  };
}

// ─── Styled ───────────────────────────────────────────────────────────────────

export default async function NoutbukiKyrgyzstanPage({ params }: Props) {
  const { locale } = await params;
  const page = getNationalCategoryPage("noutbuki-kyrgyzstan")!;
  const isEn = locale === "en";
  const isKy = locale === "ky";

  const homeLabel = isEn ? "Home" : isKy ? "Башкы бет" : "Главная";
  const h1 = isEn ? page.h1En : page.h1Ru;
  const seoText = isEn ? page.seoTextEn : page.seoTextRu;
  const faqItems = isEn ? page.faqEn : page.faqRu;

  const branchSyncParams = { q: page.apiQuery, pageSize: 12 };

  const catalog = await getSafeStorefrontCatalog(branchSyncParams);
  const products = (catalog?.items ?? []).map(mapStorefrontProduct);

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
    description: seoText.slice(0, 200),
    url: `${SITE_URL}/${locale}/noutbuki-kyrgyzstan`,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeLabel, item: `${SITE_URL}/${locale}` },
        { "@type": "ListItem", position: 2, name: isEn ? "Kyrgyzstan" : "Кыргызстан", item: `${SITE_URL}/${locale}/kyrgyzstan` },
        { "@type": "ListItem", position: 3, name: isEn ? page.nameEn : page.nameRu },
      ],
    },
  };

  return (
    <AppLayout>
      <Box pt="20px" pb="60px">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

        <Breadcrumbs
          items={[
            { label: homeLabel, href: "/" },
            { label: isEn ? "Kyrgyzstan" : "Кыргызстан", href: "/kyrgyzstan" },
            { label: isEn ? page.nameEn : page.nameRu },
          ]}
          locale={locale}
        />

        <NatHero>
          <H1 fontSize="27px">{h1}</H1>
          <p>{seoText.slice(0, 220)}…</p>
          <BadgeRow>
            <Badge>💻 {isEn ? "Laptops" : "Ноутбуки"}</Badge>
            <Badge>🇰🇬 {isEn ? "Delivery across Kyrgyzstan" : "Доставка по КР"}</Badge>
            <Badge>✅ {isEn ? "Official warranty" : "Гарантия производителя"}</Badge>
            <Badge>💳 {isEn ? "Installment" : "Рассрочка"}</Badge>
            <Badge>🏷️ HP · ASUS · Acer · Lenovo · MSI</Badge>
          </BadgeRow>
        </NatHero>

        {/* Products */}
        {products.length > 0 && (
          <Box mb="2.5rem">
            <H2 fontSize="18px" mb="1rem">
              {isEn ? "Laptops Available Now" : "Ноутбуки в наличии"}
            </H2>
            <CatalogBranchPriceSync params={branchSyncParams} />
            <ProductGrid>
              {products.slice(0, 12).map((p: any) => (
                <Link key={p.id} href={`/${locale}/product/${p.slug}`}>
                  {p.imgUrl && <img src={p.imgUrl} alt={`${p.title} — купить в Кыргызстане`} loading="lazy" />}
                  <div className="title">{p.title}</div>
                  <div className="price"><BranchPriceText id={p.id} price={p.price} oldPrice={p.oldPrice} /></div>
                </Link>
              ))}
            </ProductGrid>
            <Box textAlign="center">
              <Link
                href={`/${locale}${page.catalogPath}`}
                style={{ fontSize: 14, color: "#1565c0", fontWeight: 600, textDecoration: "none" }}
              >
                {isEn ? "View all laptops →" : "Смотреть все ноутбуки →"}
              </Link>
            </Box>
          </Box>
        )}

        {/* SEO text */}
        <SeoBox>
          <p>{seoText}</p>
        </SeoBox>

        {/* Cities */}
        <H2 fontSize="18px" mb="1rem">
          {isEn ? "Laptops by City" : "Ноутбуки по городам"}
        </H2>
        <Box mb="2.5rem" display="flex" flexWrap="wrap" style={{ gap: "0.5rem" }}>
          {[
            { nameRu: "Бишкек", nameEn: "Bishkek", href: "/noutbuki/bishkek" },
            { nameRu: "Каракол", nameEn: "Karakol", href: "/noutbuki/karakol" },
            ...MAJOR_CITIES.filter(c => c.slug !== "bishkek" && c.slug !== "karakol").map(c => ({
              nameRu: c.nameRu, nameEn: c.nameEn, href: `/noutbuki/${c.slug}`,
            })),
          ].map((city) => (
            <Link
              key={city.href}
              href={`/${locale}${city.href}`}
              style={{ fontSize: 13, color: "#1565c0", textDecoration: "none", background: "#e3f2fd", borderRadius: 20, padding: "5px 14px" }}
            >
              {isEn ? city.nameEn : city.nameRu}
            </Link>
          ))}
        </Box>

        {/* Regions */}
        <H2 fontSize="18px" mb="1rem">
          {isEn ? "Delivery to All Regions" : "Доставка по всем областям"}
        </H2>
        <Grid container spacing={3} mb="2.5rem">
          {ALL_REGIONS.map((region) => {
            const name = isEn ? region.nameEn : region.nameRu;
            return (
              <Grid item lg={3} sm={4} xs={6} key={region.slug}>
                <Link
                  href={`/${locale}/noutbuki/${region.slug}`}
                  style={{
                    display: "block", border: "1px solid #e0e0e0", borderRadius: 12,
                    padding: "0.75rem 1rem", fontSize: 13, color: "#1565c0",
                    textDecoration: "none", fontWeight: 600, background: "#fff",
                  }}
                >
                  💻 {isEn ? "Laptops in" : "Ноутбуки в"} {name}
                  <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>
                    {isEn ? `Delivery ${region.deliveryDays}` : `Доставка ${region.deliveryDays}`}
                  </div>
                </Link>
              </Grid>
            );
          })}
        </Grid>

        {/* FAQ */}
        <H2 fontSize="18px" mb="1.25rem">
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

        {/* Related national pages */}
        <H3 fontSize="14px" mb="0.75rem" color="text.muted">
          {isEn ? "Related" : "Смотрите также"}
        </H3>
        <Box display="flex" flexWrap="wrap" style={{ gap: "0.5rem" }}>
          {[
            { nameRu: "Принтеры в Кыргызстане", nameEn: "Printers in Kyrgyzstan", href: "/printery-kyrgyzstan" },
            { nameRu: "Игровые ноутбуки", nameEn: "Gaming Laptops", href: "/igrovye-noutbuki-kyrgyzstan" },
            { nameRu: "Весь Кыргызстан", nameEn: "All of Kyrgyzstan", href: "/kyrgyzstan" },
          ].map((link) => (
            <Link
              key={link.href}
              href={`/${locale}${link.href}`}
              style={{ fontSize: 13, color: "#1565c0", textDecoration: "none", background: "#e8f0fe", borderRadius: 12, padding: "4px 12px" }}
            >
              {isEn ? link.nameEn : link.nameRu}
            </Link>
          ))}
        </Box>
      </Box>
    </AppLayout>
  );
}
