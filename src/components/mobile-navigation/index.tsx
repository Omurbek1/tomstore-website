"use client";

import { useTranslations } from "next-intl";
import {
  IconHome,
  IconHomeFilled,
  IconLayoutGrid,
  IconLayoutGridFilled,
  IconShoppingBag,
  IconUser,
  IconUserFilled,
} from "@tabler/icons-react";
import { usePathname } from "@i18n/navigation";
import IntentLink from "@component/IntentLink";
import { useCartCount } from "@hook/useCart";
import styles from "./MobileNavigation.module.css";

const ITEMS = [
  { key: "home", href: "/", Icon: IconHome, ActiveIcon: IconHomeFilled, match: /^\/$/ },
  {
    key: "category",
    href: "/catalog",
    Icon: IconLayoutGrid,
    ActiveIcon: IconLayoutGridFilled,
    match: /^\/(catalog|product)/,
  },
  { key: "cart", href: "/cart", Icon: IconShoppingBag, ActiveIcon: IconShoppingBag, match: /^\/(cart|checkout)/ },
  { key: "account", href: "/profile", Icon: IconUser, ActiveIcon: IconUserFilled, match: /^\/(profile|wish-list)/ },
] as const;

/** Нижняя панель телефона (≤900px). Видимость — CSS, без скачка при загрузке. */
export default function MobileNavigationBar() {
  const t = useTranslations("mobileNav");
  const pathname = usePathname();
  const cartCount = useCartCount();

  return (
    <>
      <div className={styles.spacer} aria-hidden />
      <nav className={styles.bar} aria-label="TomStore">
        {ITEMS.map(({ key, href, Icon, ActiveIcon, match }) => {
          const active = match.test(pathname);
          const Glyph = active ? ActiveIcon : Icon;
          return (
            <IntentLink
              key={key}
              href={href}
              className={active ? `${styles.link} ${styles.active}` : styles.link}
              aria-current={active ? "page" : undefined}
            >
              <Glyph size={24} stroke={1.8} aria-hidden />
              {t(key)}
              {key === "cart" && cartCount > 0 && <span className={styles.count}>{cartCount}</span>}
            </IntentLink>
          );
        })}
      </nav>
    </>
  );
}
