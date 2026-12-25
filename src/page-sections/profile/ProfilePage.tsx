"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  IconBrandInstagram,
  IconBrandWhatsapp,
  IconChevronRight,
  IconHeart,
  IconMapPin,
  IconPhone,
  IconShoppingBag,
} from "@tabler/icons-react";
import { Link } from "@i18n/navigation";
import ThemeToggle from "@component/ThemeToggle";
import BranchPicker from "@component/branch/BranchPicker";
import { TOMSTORE_CONTACTS } from "@data/contacts";
import { useStoreContacts } from "@hook/useStoreContacts";
import { useCartCount } from "@hook/useCart";
import { useWishlistCount } from "@hook/useWishlist";
import type { StorefrontBonusTerms } from "@utils/__api__/storefront";
import BonusCard from "./BonusCard";
import styles from "./ProfilePage.module.css";

const LANGUAGES = [
  { id: "ru", label: "Русский" },
  { id: "ky", label: "Кыргызча" },
] as const;

/** То, что хранится на этом устройстве, настройки сайта и бонусы по номеру телефона. */
export default function ProfilePage({ bonus }: { bonus: StorefrontBonusTerms | null }) {
  const store = useStoreContacts();
  const t = useTranslations("siteHeader");
  const locale = useLocale();
  const wishlistCount = useWishlistCount();
  const cartCount = useCartCount();

  return (
    <div className={styles.page}>
      <h1>{t("profile")}</h1>
      <p className={styles.intro}>{t("profileIntro")}</p>

      {bonus?.login && <BonusCard terms={bonus} />}

      <div className={styles.grid}>
        <section className={styles.card}>
          <Link href={"/wish-list" as never} className={styles.row}>
            <IconHeart size={22} aria-hidden />
            <span>{t("wishlist")}</span>
            <b>{wishlistCount}</b>
            <IconChevronRight size={18} aria-hidden />
          </Link>
          <Link href={"/cart" as never} className={styles.row}>
            <IconShoppingBag size={22} aria-hidden />
            <span>{t("cart")}</span>
            <b>{cartCount}</b>
            <IconChevronRight size={18} aria-hidden />
          </Link>
        </section>

        <section className={styles.card}>
          <h2>{t("settings")}</h2>
          <div className={styles.setting}>
            <span>{t("language")}</span>
            <div className={styles.segment}>
              {LANGUAGES.map(({ id, label }) => (
                <Link
                  key={id}
                  href={"/profile" as never}
                  locale={id}
                  hrefLang={id}
                  aria-current={locale === id ? "true" : undefined}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
          <div className={styles.setting}>
            <span>{t("theme")}</span>
            <ThemeToggle />
          </div>
          <BranchPicker />
        </section>

        <section className={styles.card}>
          <h2>{t("contacts")}</h2>
          <a className={styles.row} href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer">
            <IconBrandWhatsapp size={22} aria-hidden />
            <span>{t("whatsapp")}</span>
            <IconChevronRight size={18} aria-hidden />
          </a>
          <a className={styles.row} href={`tel:${store.phone}`}>
            <IconPhone size={22} aria-hidden />
            <span>{store.phoneLabel}</span>
            <IconChevronRight size={18} aria-hidden />
          </a>
          <a className={styles.row} href={TOMSTORE_CONTACTS.instagram} target="_blank" rel="noreferrer">
            <IconBrandInstagram size={22} aria-hidden />
            <span>@tomstore.kg</span>
            <IconChevronRight size={18} aria-hidden />
          </a>
          <Link href={"/contacts" as never} className={styles.row}>
            <IconMapPin size={22} aria-hidden />
            <span>{t("address")}</span>
            <IconChevronRight size={18} aria-hidden />
          </Link>
        </section>

        <section className={styles.card}>
          <h2>{t("help")}</h2>
          {(["dostavka", "about", "blog", "vacancies"] as const).map((path) => (
            <Link key={path} href={`/${path}` as never} className={styles.row}>
              <span>{t(path === "dostavka" ? "delivery" : path)}</span>
              <IconChevronRight size={18} aria-hidden />
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
