"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import navigations from "@data/navigations";
import localizeNavigations from "@utils/localizeNavigations";
import { useNavCounts } from "@hook/useNavCounts";
import { storefrontCategoriesQueryOptions } from "@utils/__api__/storefront";
import { Link } from "@i18n/navigation";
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
  const { data: categories = [] } = useQuery(storefrontCategoriesQueryOptions());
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
              <Link
                href={group.href as never}
                className={group.id === active?.id ? styles.menuGroupActive : undefined}
                onPointerEnter={() => setActiveId(group.id)}
                onFocus={() => setActiveId(group.id)}
              >
                {group.title}
              </Link>
            </li>
          ))}
          <li>
            <Link href={"/catalog" as never} className={styles.menuAll}>
              {t("allProducts")}
            </Link>
          </li>
        </ul>

        <div className={styles.menuColumns}>
          {active?.columns.map((category) => (
            <div key={category.href}>
              <Link href={category.href as never} className={styles.menuTitle}>
                {category.title}
              </Link>
              {category.subCategories?.map((sub) => (
                <Link key={sub.href + sub.title} href={sub.href as never}>
                  {sub.title}
                </Link>
              ))}
            </div>
          ))}
        </div>

        {live.length > 0 && (
          <div className={styles.menuLive}>
            <p>{t("categoriesInStock")}</p>
            <div>
              {live.map((c) => (
                <Link key={String(c.id)} href={`/catalog/${c.slug}` as never}>
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className={styles.menuFooter}>
          {INFO_LINKS.map((link) => (
            <Link key={link.href} href={link.href as never}>
              {t(link.key)}
            </Link>
          ))}
          <span className={styles.menuBranch}>
            <BranchPicker />
          </span>
        </div>
      </div>
    </div>
  );
}
