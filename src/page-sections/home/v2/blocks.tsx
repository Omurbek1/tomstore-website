import { getTranslations } from "next-intl/server";
import {
  IconBriefcase,
  IconBrush,
  IconBrandWhatsapp,
  IconChevronRight,
  IconCube,
  IconDeviceGamepad2,
  IconMapPin,
  IconMessageCircle,
  IconPrinter,
  IconSchool,
  IconShoppingBagCheck,
  IconSparkles,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { Link } from "@i18n/navigation";
import NextImage from "@component/NextImage";
import ProductCard from "@component/product-card";
import { TOMSTORE_CONTACTS } from "@data/contacts";
import type Category from "@models/category.model";
import type Product from "@models/product.model";
import { currency } from "@utils/utils";
import AskTile from "./AskTile";
import CategoryArt from "./CategoryArt";
import styles from "./Home.module.css";

const MAP_QUERY = encodeURIComponent("Бишкек, Калыка Акиева 66, ТЦ Весна");
const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(" ");

const discountOf = (p: Product) =>
  p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;

/** Лента круглых фото со скидкой. Нет товаров со старой ценой — нет ленты. */
export async function SaleStrip({ products, locale }: { products: Product[]; locale: string }) {
  const items = products.filter((p) => discountOf(p) > 0);
  if (!items.length) return null;
  const t = await getTranslations("homePage");

  return (
    <div className={styles.strip}>
      <div className={styles.stripInner}>
        {items.map((p) => (
          <Link key={p.id} href={`/product/${p.slug}` as never} className={styles.ring} aria-label={p.title}>
            <span className={styles.ringImage}>
              <NextImage src={p.thumbnail} alt="" width={88} height={88} sizes="88px" style={{ objectFit: "contain" }} />
            </span>
            <em>−{discountOf(p)}%</em>
            <b>{currency(p.price, 0, locale)}</b>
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

/** Bento: главный баннер и три быстрых действия. */
export async function Bento({ title }: { title?: string }) {
  const t = await getTranslations("homePage");
  const whatsapp = `https://wa.me/${TOMSTORE_CONTACTS.whatsapp}?text=${encodeURIComponent(t("pickMessage"))}`;

  return (
    <section className={styles.bento}>
      <Link href={"/catalog" as never} className={styles.hero}>
        <span className={styles.heroText}>
          <small>{t("eyebrow")}</small>
          <h1>{title || t("title")}</h1>
          <span>{t("subtitle")}</span>
          <strong>
            {t("cta")}
            <IconChevronRight size={18} aria-hidden />
          </strong>
        </span>
        <CategoryArt name="laptops" className={styles.heroArt} />
      </Link>

      <a href={whatsapp} target="_blank" rel="noreferrer" className={styles.quick}>
        <i className={styles.iconGreen}>
          <IconBrandWhatsapp size={24} aria-hidden />
        </i>
        <span>
          <b>{t("pickTitle")}</b>
          <small>{t("pickText")}</small>
        </span>
      </a>
      <AskTile className={styles.quick}>
        <i>
          <IconSparkles size={24} aria-hidden />
        </i>
        <span>
          <b>{t("askTitle")}</b>
          <small>{t("askText")}</small>
        </span>
      </AskTile>
      <a href="#store" className={cx(styles.quick, styles.quickWide)}>
        <i className={styles.iconOrange}>
          <IconMapPin size={24} aria-hidden />
        </i>
        <span>
          <b>{t("visitTitle")}</b>
          <small>{t("visitText")}</small>
        </span>
      </a>
    </section>
  );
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

export async function CategoryTiles({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const t = await getTranslations("homePage");
  const bySlug = new Map(categories.map((c) => [c.slug, c.totalProducts ?? 0]));
  const tiles = TILES.map((tile) => ({
    ...tile,
    // Раздел меню шире категории CRM (МФУ лежат отдельно) — берём его счётчик.
    count: counts[tile.href] ?? tile.categories.reduce((sum, slug) => sum + (bySlug.get(slug) ?? 0), 0),
  })).filter((tile) => tile.count > 0);
  if (!tiles.length) return null;

  return (
    <section aria-labelledby="home-categories">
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

/** Вход в 3D-зал: three.js грузится уже там, главная остаётся лёгкой. */
export async function HallBanner() {
  const t = await getTranslations("hall");
  return (
    <Link href={"/3d" as never} className={styles.hall}>
      <i>
        <IconCube size={28} stroke={1.7} aria-hidden />
      </i>
      <span>
        <b>{t("homeTitle")}</b>
        <small>{t("homeText")}</small>
      </span>
      <IconChevronRight size={22} aria-hidden />
    </Link>
  );
}

export const TASKS = [
  { key: "study", href: "/catalog/laptops/study", Icon: IconSchool },
  { key: "office", href: "/catalog/printers/office", Icon: IconBriefcase },
  { key: "gaming", href: "/catalog/laptops/gaming", Icon: IconDeviceGamepad2 },
  { key: "design", href: "/catalog/laptops/design", Icon: IconBrush },
  { key: "print", href: "/catalog/printers/home", Icon: IconPrinter },
] as const;

/** Подбор по задаче. Подборка без товаров не показывается. */
export async function Tasks({ counts }: { counts: Record<string, number> }) {
  const tasks = TASKS.filter(({ href }) => (counts[href] ?? 0) > 0);
  if (!tasks.length) return null;
  const t = await getTranslations("homePage");

  return (
    <section aria-labelledby="home-tasks">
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
export async function ProductRow({ id, title, href, products }: { id: string; title: string; href: string; products: Product[] }) {
  if (!products.length) return null;
  const t = await getTranslations("homePage");

  return (
    <section aria-labelledby={id}>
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

const ADVANTAGES = [
  { key: "delivery", Icon: IconTruckDelivery },
  { key: "pickup", Icon: IconMapPin },
  { key: "help", Icon: IconMessageCircle },
  { key: "order", Icon: IconShoppingBagCheck },
] as const;

export async function Advantages() {
  const t = await getTranslations("homePage");
  return (
    <section aria-labelledby="home-why">
      <h2 id="home-why" className={styles.heading}>
        {t("why")}
      </h2>
      <ul className={styles.advantages}>
        {ADVANTAGES.map(({ key, Icon }) => (
          <li key={key}>
            <Icon size={28} stroke={1.7} aria-hidden />
            <b>{t(`adv.${key}`)}</b>
            <small>{t(`adv.${key}Text`)}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

export async function StoreMap() {
  const [t, header] = await Promise.all([getTranslations("homePage"), getTranslations("siteHeader")]);
  return (
    <section id="store" className={styles.store} aria-labelledby="home-store">
      <div className={styles.storeInfo}>
        <h2 id="home-store">{t("where")}</h2>
        <p>{header("address")}</p>
        <p>{t("hours")}</p>
        <p>
          <a href={`tel:${TOMSTORE_CONTACTS.phone}`}>{TOMSTORE_CONTACTS.phoneLabel}</a>
        </p>
        <a
          className={styles.route}
          href={`https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`}
          target="_blank"
          rel="noreferrer"
        >
          {t("route")}
        </a>
      </div>
      <iframe
        title={t("map")}
        src={`https://www.google.com/maps?q=${MAP_QUERY}&z=16&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}
