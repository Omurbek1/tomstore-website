import { getLocale, getTranslations } from "next-intl/server";
import { getNavCounts } from "@lib/navCounts";
import { getCategories, getSafeStorefrontHome } from "@utils/__api__/storefront";
import { Advantages, Bento, HallBanner } from "./v2/blocks";
import { homeRows, TASK_HREFS } from "./v2/homeRows";
import { CategoryTiles, ProductRow, SaleStrip, StoreMap, Tasks } from "./v2/storeBlocks";
import styles from "./v2/Home.module.css";

/**
 * Главная. Порядок блоков — ТЗ владельца; блок без данных не показывается.
 * Страница статическая, с товарами основного магазина; блоки из storeBlocks
 * подменяют их, когда покупатель выбрал другой магазин.
 */
export default async function HomePage() {
  const [home, categories, counts, locale, t] = await Promise.all([
    getSafeStorefrontHome(),
    getCategories().catch(() => []),
    getNavCounts([...Object.values(TASK_HREFS), "/catalog/printers"]),
    getLocale(),
    getTranslations("homePage"),
  ]);

  const rows = homeRows(home);

  return (
    <main className={styles.page}>
      <SaleStrip rows={rows} />
      <div className={styles.container}>
        {/* Заголовок из CRM — на русском; для ky/en берём перевод. */}
        <Bento title={locale === "ru" ? home.hero?.title : undefined} />
        <CategoryTiles categories={categories} counts={counts} />
        <HallBanner />
        <Tasks counts={counts} />
        <ProductRow id="home-sale" title={t("saleTitle")} href="/catalog/sale" row="sale" rows={rows} />
        <ProductRow id="home-new" title={t("newTitle")} href="/catalog?sort=newest" row="fresh" rows={rows} />
        <ProductRow id="home-popular" title={t("popularTitle")} href="/catalog" row="popular" rows={rows} />
        <Advantages />
        <StoreMap />
      </div>
    </main>
  );
}
