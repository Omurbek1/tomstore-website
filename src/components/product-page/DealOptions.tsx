"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { IconTag } from "@tabler/icons-react";
import useCurrency from "@hook/useCurrency";
import type { StorefrontInstallment } from "@utils/__api__/storefront";
import RequestDialog, { type RequestTarget } from "./RequestDialog";
import styles from "./DealOptions.module.css";

type Props = {
  title: string;
  price: number;
  installments: StorefrontInstallment[];
  target: RequestTarget;
  slug: string;
};

/** Рассрочка 0% (условия из CRM; нет условий — нет блока) и своя цена. */
export default function DealOptions({ title, price, installments, target, slug }: Props) {
  const t = useTranslations("productPage");
  const formatCurrency = useCurrency();
  const [termId, setTermId] = useState<string>();
  const [ask, setAsk] = useState<"offer" | "installment" | null>(null);
  const opener = useRef<HTMLButtonElement>(null);

  // Сначала самый длинный срок: у него меньше платёж.
  const term = installments.find((i) => i.id === termId) ?? installments[installments.length - 1];
  // Один срок у двух партнёров — без названия чипы не различить.
  const repeats = new Set(installments.map((i) => i.months)).size < installments.length;
  const monthly = term ? Math.ceil(price / term.months) : 0;

  const open = (kind: "offer" | "installment") => (e: { currentTarget: HTMLButtonElement }) => {
    opener.current = e.currentTarget;
    setAsk(kind);
  };

  return (
    <div className={styles.root}>
      {term && (
        <section className={styles.installment} aria-labelledby="product-installment">
          <h2 id="product-installment">{t("installment")}</h2>
          <p className={styles.monthly} aria-live="polite">
            {t("perMonth", { sum: formatCurrency(monthly, 0) })}
          </p>
          <div className={styles.terms} role="group" aria-labelledby="product-installment">
            {installments.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === term.id} onClick={() => setTermId(item.id)}>
                {t("months", { count: item.months })}
                {repeats && ` · ${item.name}`}
              </button>
            ))}
          </div>
          <p className={styles.note}>{t("total", { sum: formatCurrency(price, 0), name: term.name })}</p>
          <button type="button" className={styles.cta} onClick={open("installment")}>
            {t("installmentCta")}
          </button>
        </section>
      )}

      <button type="button" className={styles.offer} onClick={open("offer")}>
        <IconTag size={22} stroke={1.8} aria-hidden />
        {t("offerCta")}
      </button>

      {ask && (
        <RequestDialog
          kind={ask}
          title={title}
          price={price}
          installment={term}
          monthly={monthly}
          target={target}
          slug={slug}
          onClose={() => {
            setAsk(null);
            opener.current?.focus();
          }}
        />
      )}
    </div>
  );
}
