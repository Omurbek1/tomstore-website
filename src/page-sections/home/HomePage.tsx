import { getLocale, getTranslations } from "next-intl/server";
import { HomeBranchPriceSync } from "@component/branch/BranchPriceSync";
import { getNavCounts } from "@lib/navCounts";
import type Product from "@models/product.model";
import {
  getCategories,
  getSafeStorefrontHome,
  mapStorefrontProduct,
  type StorefrontHomeResponse,
} from "@utils/__api__/storefront";
import {
  Advantages,
  Bento,
  CategoryTiles,
  HallBanner,
  ProductRow,
  SaleStrip,
  StoreMap,
  Tasks,
  TASKS,
} from "./v2/blocks";
import styles from "./v2/Home.module.css";

const ROW_SIZE = 10;
const ROW_COLUMNS = 5;

/** Товары для главной: только с фото, без повторов и без нулевого остатка. */
const pick = (raw: StorefrontHomeResponse["newProducts"] | undefined, used: Set<string>): Product[] => {
  const out: Product[] = [];
  for (const item of raw ?? []) {
    if (!item.mainImage || used.has(item.id) || out.length >= ROW_SIZE) continue;
    const product = mapStorefrontProduct(item);
    if (product.quantity === 0 && product.availabilityLabel !== "Под заказ") continue;
    out.push(product);
  }
  // На компьютере в ряду пять карточек: неполный второй ряд не показываем.
  const full = out.length > ROW_COLUMNS ? out.slice(0, out.length - (out.length % ROW_COLUMNS)) : out;
  full.forEach((product) => used.add(String(product.id)));
  return full;
};

/** Главная. Порядок блоков — ТЗ владельца; блок без данных не показывается. */
export default async function HomePage() {
  const [home, categories, counts, locale, t] = await Promise.all([
    getSafeStorefrontHome(),
    getCategories().catch(() => []),
    getNavCounts([...TASKS.map((task) => task.href), "/catalog/printers"]),
    getLocale(),
    getTranslations("homePage"),
  ]);

  const used = new Set<string>();
  const sale = pick(home.saleProducts, used);
  const fresh = pick(home.newProducts, used);
  const popular = pick([...(home.popularProducts ?? []), ...(home.recommendedProducts ?? [])], used);

  return (
    <main className={styles.page}>
      <HomeBranchPriceSync />
      <SaleStrip products={sale} locale={locale} />
      <div className={styles.container}>
        {/* Заголовок из CRM — на русском; для ky/en берём перевод. */}
        <Bento title={locale === "ru" ? home.hero?.title : undefined} />
        <CategoryTiles categories={categories} counts={counts} />
        <HallBanner />
        <Tasks counts={counts} />
        <ProductRow id="home-sale" title={t("saleTitle")} href="/catalog/sale" products={sale} />
        <ProductRow id="home-new" title={t("newTitle")} href="/catalog?sort=newest" products={fresh} />
        <ProductRow id="home-popular" title={t("popularTitle")} href="/catalog" products={popular} />
        <Advantages />
        <StoreMap />
      </div>
    </main>
  );
}
