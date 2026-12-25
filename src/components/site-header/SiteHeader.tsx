"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { IconHeart, IconLayoutGrid, IconShoppingBag, IconUser, IconX } from "@tabler/icons-react";
import { usePathname } from "@i18n/navigation";
import IntentLink from "@component/IntentLink";
import Sidenav from "@component/sidenav/Sidenav";
import { useCartCount } from "@hook/useCart";
import { useWishlistCount } from "@hook/useWishlist";
import CatalogMenu from "./CatalogMenu";
import HeaderSearch from "./HeaderSearch";
import LanguageSwitch from "./LanguageSwitch";
import styles from "./SiteHeader.module.css";

const MiniCart = dynamic(() => import("@component/mini-cart"), { ssr: false });

const Count = ({ value }: { value: number }) =>
  value > 0 ? <em className={styles.count}>{value > 99 ? "99+" : value}</em> : null;

/**
 * Шапка сайта: одна липкая строка. На телефоне — логотип, поиск и язык,
 * остальное внизу (MobileNavigationBar).
 */
export default function SiteHeader() {
  const t = useTranslations("siteHeader");
  const pathname = usePathname();
  const cartCount = useCartCount();
  const wishlistCount = useWishlistCount();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <header className={styles.header}>
        <a href="#content" className={styles.skip}>
          {t("skip")}
        </a>
        <div className={styles.row}>
          <IntentLink href="/" className={styles.logo} aria-label={t("home")}>
            <Image src="/assets/images/logo-no-bg.svg" alt="" width={102} height={68} priority unoptimized />
          </IntentLink>

          <button
            ref={menuButton}
            type="button"
            className={styles.catalog}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t("closeCatalog") : t("openCatalog")}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <IconX size={20} aria-hidden /> : <IconLayoutGrid size={20} aria-hidden />}
            {t("catalog")}
          </button>

          <HeaderSearch />

          <nav className={styles.actions} aria-label="TomStore">
            <LanguageSwitch className={styles.action} />
            <IntentLink href={"/wish-list"} className={`${styles.action} ${styles.desktop}`}>
              <IconHeart size={22} stroke={1.8} aria-hidden />
              <span>{t("wishlist")}</span>
              <Count value={wishlistCount} />
            </IntentLink>
            <button
              type="button"
              className={`${styles.action} ${styles.desktop}`}
              onClick={() => setCartOpen(true)}
              aria-haspopup="dialog"
            >
              <IconShoppingBag size={22} stroke={1.8} aria-hidden />
              <span>{t("cart")}</span>
              <Count value={cartCount} />
            </button>
            <IntentLink
              href={"/profile"}
              className={`${styles.profile} ${styles.desktop}`}
              aria-current={pathname === "/profile" ? "page" : undefined}
            >
              <IconUser size={20} stroke={1.8} aria-hidden />
              {t("profile")}
            </IntentLink>
          </nav>
        </div>
        {menuOpen && <CatalogMenu onNavigate={closeMenu} />}
      </header>

      {menuOpen && <div className={styles.backdrop} onClick={closeMenu} aria-hidden />}

      <Sidenav
        open={cartOpen}
        width={380}
        position="right"
        handle={<span hidden />}
        onClose={() => setCartOpen(false)}
      >
        {cartOpen && <MiniCart />}
      </Sidenav>
    </>
  );
}
