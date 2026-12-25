"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { IconBrandInstagram, IconBrandWhatsapp, IconPhone } from "@tabler/icons-react";
import IntentLink from "@component/IntentLink";
import { TOMSTORE_CONTACTS } from "@data/contacts";
import { useStoreContacts } from "@hook/useStoreContacts";
import styles from "./Footer1.module.css";

const CATALOG = ["laptops", "printers", "supplies", "accessories", "components"] as const;
const INFO = [
  { href: "/3d", key: "hall" },
  { href: "/dostavka", key: "delivery" },
  { href: "/contacts", key: "contacts" },
  { href: "/about", key: "about" },
  { href: "/blog", key: "blog" },
  { href: "/vacancies", key: "vacancies" },
] as const;

/** Подвал: только существующие страницы и настоящие контакты. */
export default function Footer1() {
  const t = useTranslations("footer");
  const h = useTranslations("siteHeader");
  const home = useTranslations("homePage");
  const store = useStoreContacts();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div>
          <IntentLink href="/" aria-label={h("home")}>
            <Image src="/assets/images/logo-no-bg.svg" alt="" width={120} height={80} unoptimized className={styles.logo} />
          </IntentLink>
          <p>{t("description")}</p>
        </div>
        <nav aria-labelledby="footer-catalog">
          <h2 id="footer-catalog">{h("catalog")}</h2>
          <ul>
            {CATALOG.map((key) => (
              <li key={key}>
                <IntentLink href={`/catalog/${key}`}>{home(`cat.${key}`)}</IntentLink>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-info">
          <h2 id="footer-info">{h("help")}</h2>
          <ul>
            {INFO.map(({ href, key }) => (
              <li key={key}>
                <IntentLink href={href}>{h(key)}</IntentLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.contacts}>
          <h2>{h("contacts")}</h2>
          <p>{store.name ? [store.name, store.address].filter(Boolean).join(", ") : h("address")}</p>
          {!store.name && <p>{home("hours")}</p>}
          <a href={`tel:${store.phone}`}>
            <IconPhone size={18} aria-hidden />
            {store.phoneLabel}
          </a>
          <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer">
            <IconBrandWhatsapp size={18} aria-hidden />
            WhatsApp
          </a>
          <a href={TOMSTORE_CONTACTS.instagram} target="_blank" rel="noreferrer">
            <IconBrandInstagram size={18} aria-hidden />
            @tomstore.kg
          </a>
        </div>
      </div>
    </footer>
  );
}
