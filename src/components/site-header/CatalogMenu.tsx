"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import navigations from "@data/navigations";
import localizeNavigations from "@utils/localizeNavigations";
import { useNavCounts } from "@hook/useNavCounts";
import { storefrontCategoriesQueryOptions } from "@utils/__api__/storefront";
import IntentLink from "@component/IntentLink";
import { useBranch } from "@context/BranchContext";
import BranchPicker from "@component/branch/BranchPicker";
import styles from "./SiteHeader.module.css";

const INFO_LINKS = [
  { href: "/dostavka", key: "delivery" },
  { href: "/contacts", key: "contacts" },
  { href: "/about", key: "about" },
  { href: "/blog", key: "blog" },
] as const;

/** Мегаменю: категории сайта, их подкатегории и то, что сейчас в продаже. */
export default function CatalogMenu({ onNavigate }: { onNavigate: () => void }) {
  const t = useTranslations("siteHeader");
  const allT = useTranslations();
  const counts = useNavCounts();
  // Разделы без товаров не показываем (адреса при этом работают).
  const groups = useMemo(() => {
    const visible = (href: string) => !counts || (counts[href] ?? 0) > 0;
    return localizeNavigations(navigations, allT)
      .filter((n) => n.menuData?.categories?.length && visible(n.href))
      .map((n) => ({
        ...n,
        columns: (n.menuData?.categories ?? [])
          .map((c) => ({ ...c, subCategories: c.subCategories?.filter((s) => visible(s.href)) }))
          .filter((c) => visible(c.href) || c.subCategories?.length),
      }));
  }, [allT, counts]);
  const [activeId, setActiveId] = useState(groups[0]?.id);
  const active = groups.find((g) => g.id === activeId) ?? groups[0];
  const { branchParam } = useBranch();
  const { data: categories = [] } = useQuery(storefrontCategoriesQueryOptions(branchParam));
  const live = categories.filter((c) => c.totalProducts);

  return (
    <div
      className={styles.menu}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) onNavigate();
      }}
    >
      <div className={styles.menuInner}>
        <ul className={styles.menuGroups}>
          {groups.map((group) => (
            <li key={group.id}>
              <IntentLink
                href={group.href}
                className={group.id === active?.id ? styles.menuGroupActive : undefined}
                onPointerEnter={() => setActiveId(group.id)}
                onFocus={() => setActiveId(group.id)}
              >
                {group.title}
              </IntentLink>
            </li>
          ))}
          <li>
            <IntentLink href={"/catalog"} className={styles.menuAll}>
              {t("allProducts")}
            </IntentLink>
          </li>
        </ul>

        <div className={styles.menuColumns}>
          {active?.columns.map((category) => (
            <div key={category.href}>
              <IntentLink href={category.href} className={styles.menuTitle}>
                {category.title}
              </IntentLink>
              {category.subCategories?.map((sub) => (
                <IntentLink key={sub.href + sub.title} href={sub.href}>
                  {sub.title}
                </IntentLink>
              ))}
            </div>
          ))}
        </div>

        {live.length > 0 && (
          <div className={styles.menuLive}>
            <p>{t("categoriesInStock")}</p>
            <div>
              {live.map((c) => (
                <IntentLink key={String(c.id)} href={`/catalog/${c.slug}`}>
                  {c.name}
                </IntentLink>
              ))}
            </div>
          </div>
        )}

        <div className={styles.menuFooter}>
          {INFO_LINKS.map((link) => (
            <IntentLink key={link.href} href={link.href}>
              {t(link.key)}
            </IntentLink>
          ))}
          <span className={styles.menuBranch}>
            <BranchPicker />
          </span>
        </div>
      </div>
    </div>
  );
}
