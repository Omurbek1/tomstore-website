"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import {
  IconBriefcase,
  IconBrush,
  IconBrandWhatsapp,
  IconChevronRight,
  IconDeviceGamepad2,
  IconMapPin,
  IconPrinter,
  IconSchool,
} from "@tabler/icons-react";
import { Link } from "@i18n/navigation";
import LazyMap from "@component/LazyMap";
import NextImage from "@component/NextImage";
import ProductCard from "@component/product-card";
import { useBranch } from "@context/BranchContext";
import useCurrency from "@hook/useCurrency";
import { useNavCounts } from "@hook/useNavCounts";
import { useStoreContacts } from "@hook/useStoreContacts";
import type Category from "@models/category.model";
import type Product from "@models/product.model";
import { storefrontCategoriesQueryOptions, storefrontHomeQueryOptions } from "@utils/__api__/storefront";
import CategoryArt from "./CategoryArt";
import { homeRows, TASK_HREFS, type HomeRows } from "./homeRows";
import styles from "./Home.module.css";

/**
 * Блоки главной, которые зависят от выбранного магазина. С сервера приходят
 * данные основного; выбран другой — берём его данные. Пока они грузятся, блок
 * держит место, но чужих товаров не показывает.
 */
const MAP_QUERY = encodeURIComponent("Бишкек, Калыка Акиева 66, ТЦ Весна");
const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(" ");
const hiddenWhile = (waiting: boolean) => (waiting ? ({ visibility: "hidden" } as const) : undefined);
const NO_ROWS: HomeRows = { sale: [], fresh: [], popular: [] };

const TASKS = [
  { key: "study", href: TASK_HREFS.study, Icon: IconSchool },
  { key: "office", href: TASK_HREFS.office, Icon: IconBriefcase },
  { key: "gaming", href: TASK_HREFS.gaming, Icon: IconDeviceGamepad2 },
  { key: "design", href: TASK_HREFS.design, Icon: IconBrush },
  { key: "print", href: TASK_HREFS.print, Icon: IconPrinter },
] as const;

function useStoreRows(initial: HomeRows): HomeRows & { waiting: boolean } {
  const { branchParam, resolved } = useBranch();
  const { data, isPending } = useQuery({
    ...storefrontHomeQueryOptions(branchParam),
    select: homeRows,
    enabled: !!branchParam,
  });
  if (!branchParam) return { ...initial, waiting: !resolved };
  return isPending ? { ...initial, waiting: true } : { ...(data ?? NO_ROWS), waiting: false };
}

const discountOf = (p: Product) =>
  p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;

/** Лента круглых фото со скидкой. Нет товаров со старой ценой — нет ленты. */
export function SaleStrip({ rows }: { rows: HomeRows }) {
  const t = useTranslations("homePage");
  const formatCurrency = useCurrency();
  const { sale, waiting } = useStoreRows(rows);
  const items = sale.filter((p) => discountOf(p) > 0);
  if (!items.length) return null;

  return (
    <div className={styles.strip} style={hiddenWhile(waiting)}>
      <div className={styles.stripInner}>
        {items.map((p) => (
          <Link key={p.id} href={`/product/${p.slug}` as never} className={styles.ring} aria-label={p.title}>
            <span className={styles.ringImage}>
              <NextImage src={p.thumbnail} alt="" width={88} height={88} sizes="88px" style={{ objectFit: "contain" }} />
            </span>
            <em>−{discountOf(p)}%</em>
            <b>{formatCurrency(p.price, 0)}</b>
          </Link>
        ))}
        <Link href={"/catalog/sale" as never} className={styles.ring}>
          <span className={cx(styles.ringImage, styles.ringAll)}>
            <IconChevronRight size={28} aria-hidden />
          </span>
          <b>{t("allSale")}</b>
        </Link>
      </div>
    </div>
  );
}

/** Быстрая плитка: WhatsApp выбранного магазина. */
export function WhatsAppTile() {
  const t = useTranslations("homePage");
  const store = useStoreContacts();
  const whatsapp = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(t("pickMessage"))}`;
  return (
      <a href={whatsapp} target="_blank" rel="noreferrer" className={styles.quick}>
        <i className={styles.iconGreen}>
          <IconBrandWhatsapp size={24} aria-hidden />
        </i>
        <span>
          <b>{t("pickTitle")}</b>
          <small>{t("pickText")}</small>
        </span>
      </a>
  );
}

/** Быстрая плитка: где магазин. */
export function VisitTile() {
  const t = useTranslations("homePage");
  const branch = useTranslations("branch");
  const store = useStoreContacts();
  return (
      <a href="#store" className={cx(styles.quick, styles.quickWide)}>
        <i className={styles.iconOrange}>
          <IconMapPin size={24} aria-hidden />
        </i>
        <span>
          <b>{store.name ? branch("storeName", { store: store.name }) : t("visitTitle")}</b>
          <small>{store.name ? store.address : t("visitText")}</small>
        </span>
      </a>
  );
}

/** Строка «Самовывоз» в преимуществах. */
export function PickupText() {
  const t = useTranslations("homePage");
  const branch = useTranslations("branch");
  const { name } = useStoreContacts();
  return name ? branch("storeName", { store: name }) : t("adv.pickupText");
}

/** Плитки каталога. categories — слаги CRM, чьи товары считаем в плитке. */
const TILES: Array<{ key: string; href: string; categories: string[]; size?: "big" | "wide" }> = [
  { key: "laptops", href: "/catalog/laptops", categories: ["noutbuki", "igrovye-noutbuki"], size: "big" },
  { key: "printers", href: "/catalog/printers", categories: ["printery"], size: "wide" },
  { key: "supplies", href: "/catalog/supplies", categories: ["rashodnik-dlya-pechati"] },
  { key: "computers", href: "/catalog/kompyutery", categories: ["kompyutery"] },
  { key: "monitors", href: "/catalog/monitory", categories: ["monitory"] },
  { key: "projectors", href: "/catalog/proektory", categories: ["proektory"] },
  { key: "accessories", href: "/catalog/accessories", categories: ["aksessuary"], size: "wide" },
  { key: "components", href: "/catalog/components", categories: ["komplektuyuschie"] },
  { key: "network", href: "/catalog/network", categories: ["setevoe-oborudovanie"] },
];

export function CategoryTiles(initial: { categories: Category[]; counts: Record<string, number> }) {
  const t = useTranslations("homePage");
  const { branchParam, resolved } = useBranch();
  const own = useQuery({ ...storefrontCategoriesQueryOptions(branchParam), enabled: !!branchParam });
  const ownCounts = useNavCounts(!!branchParam);
  const categories = branchParam ? (own.data ?? []) : initial.categories;
  const counts = branchParam ? (ownCounts ?? {}) : initial.counts;
  const waiting = !resolved || (!!branchParam && own.isPending);
  const bySlug = new Map(categories.map((c) => [c.slug, c.totalProducts ?? 0]));
  const tiles = TILES.map((tile) => ({
    ...tile,
    // Раздел меню шире категории CRM (МФУ лежат отдельно) — берём его счётчик.
    count: counts[tile.href] ?? tile.categories.reduce((sum, slug) => sum + (bySlug.get(slug) ?? 0), 0),
  })).filter((tile) => tile.count > 0);
  if (!tiles.length && !waiting) return null;

  return (
    <section aria-labelledby="home-categories" style={hiddenWhile(waiting)}>
      <h2 id="home-categories" className={styles.srOnly}>
        {t("categories")}
      </h2>
      <div className={styles.tiles}>
        {tiles.map(({ key, href, count, size }) => (
          <Link
            key={key}
            href={href as never}
            className={cx(styles.tile, size === "big" && styles.tileBig, size === "wide" && styles.tileWide)}
          >
            <b>{t(`cat.${key}`)}</b>
            <small>{t("count", { count })}</small>
            <CategoryArt name={key} className={styles.tileArt} />
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Подбор по задаче. Подборка без товаров не показывается. */
export function Tasks({ counts: initial }: { counts: Record<string, number> }) {
  const t = useTranslations("homePage");
  const { branchParam, resolved } = useBranch();
  const own = useNavCounts(!!branchParam);
  const counts = branchParam ? own : initial;
  const tasks = counts ? TASKS.filter(({ href }) => (counts[href] ?? 0) > 0) : [];
  if (!counts || !tasks.length) return null;

  return (
    <section aria-labelledby="home-tasks" style={hiddenWhile(!resolved)}>
      <h2 id="home-tasks" className={styles.heading}>
        {t("tasks")}
      </h2>
      <div className={styles.tasks}>
        {tasks.map(({ key, href, Icon }) => (
          <Link key={key} href={href as never} className={styles.task}>
            <i>
              <Icon size={24} stroke={1.8} aria-hidden />
            </i>
            <span>
              <b>{t(`task.${key}`)}</b>
              <small>{t(`taskHint.${key}`)}</small>
            </span>
            <em>{counts[href]}</em>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Ряд карточек: на телефоне листается, на компьютере — сетка. */
export function ProductRow({ id, title, href, row, rows }: { id: string; title: string; href: string; row: keyof HomeRows; rows: HomeRows }) {
  const t = useTranslations("homePage");
  const store = useStoreRows(rows);
  const products = store[row];
  if (!products.length) return null;

  return (
    <section aria-labelledby={id} style={hiddenWhile(store.waiting)}>
      <div className={styles.rowHead}>
        <h2 id={id} className={styles.heading}>
          {title}
        </h2>
        <Link href={href as never} aria-label={`${t("seeAll")}: ${title}`}>
          {t("seeAll")}
          <IconChevronRight size={18} aria-hidden />
        </Link>
      </div>
      <div className={styles.row}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} sizes="(max-width: 900px) 170px, 260px" />
        ))}
      </div>
    </section>
  );
}

/** Где магазин. Карта и часы — только основного: у других в CRM короткий адрес. */
export function StoreMap() {
  const t = useTranslations("homePage");
  const header = useTranslations("siteHeader");
  const branch = useTranslations("branch");
  const store = useStoreContacts();
  return (
    <section id="store" className={styles.store} aria-labelledby="home-store">
      <div className={styles.storeInfo}>
        <h2 id="home-store">{store.name ? branch("storeName", { store: store.name }) : t("where")}</h2>
        <p>{store.name ? store.address : header("address")}</p>
        {!store.name && <p>{t("hours")}</p>}
        <p>
          <a href={`tel:${store.phone}`}>{store.phoneLabel}</a>
        </p>
        {!store.name && (
          <a
            className={styles.route}
            href={`https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`}
            target="_blank"
            rel="noreferrer"
          >
            {t("route")}
          </a>
        )}
      </div>
      {!store.name && (
        <LazyMap
          className={styles.map}
          title={t("map")}
          src={`https://www.google.com/maps?q=${MAP_QUERY}&z=16&output=embed`}
        />
      )}
    </section>
  );
}
