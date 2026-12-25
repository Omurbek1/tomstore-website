"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@i18n/navigation";

/** Следующий язык: RU ↔ KG (с /en — на русский). Остаёмся на той же странице. */
function Switch({ className }: { className?: string }) {
  const t = useTranslations("siteHeader");
  const locale = useLocale();
  const pathname = usePathname();
  const query = Object.fromEntries(useSearchParams().entries());
  const next = locale === "ru" ? "ky" : "ru";
  const current = locale === "ky" ? "KG" : locale.toUpperCase();

  return (
    <Link
      href={{ pathname, query } as never}
      locale={next}
      className={className}
      prefetch={false}
      hrefLang={next}
      aria-label={`${current}. ${t("language")}: ${next === "ky" ? "Кыргызча" : "Русский"}`}
    >
      <b>{current}</b>
      <span>{t("language")}</span>
    </Link>
  );
}

export default function LanguageSwitch(props: { className?: string }) {
  return (
    <Suspense fallback={<span className={props.className} aria-hidden />}>
      <Switch {...props} />
    </Suspense>
  );
}
