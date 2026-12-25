"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { IconX } from "@tabler/icons-react";
import { Link } from "@i18n/navigation";
import NextImage from "@component/NextImage";
import { useBranchPrice } from "@context/BranchContext";
import useCurrency from "@hook/useCurrency";
import { useSpecs } from "@hook/useSpecs";
import type Product from "@models/product.model";
import type { ProductSpecs } from "@models/product.model";
import styles from "./Hall.module.css";

const ROWS = ["cpu", "ram", "ssd", "gpu", "screen", "print", "color", "wifi", "ciss"] as const satisfies ReadonlyArray<keyof ProductSpecs>;

function Price({ product }: { product: Product }) {
  const formatCurrency = useCurrency();
  return <b>{formatCurrency(useBranchPrice(product.id, product.price, product.oldPrice).price, 0)}</b>;
}

/** Сравнение 2–3 товаров по данным CRM. Чего в карточке нет — прочерк. */
export default function CompareDialog({ products, onClose }: { products: Product[]; onClose: () => void }) {
  const t = useTranslations("hall");
  const { nameLabel, valueLabel } = useSpecs();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);
  const rows = ROWS.filter((key) => products.some((p) => p.specs?.[key]));

  return (
    <dialog
      ref={dialog}
      className={styles.compare}
      aria-labelledby="compare-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div>
        <header>
          <h2 id="compare-title">{t("compareTitle")}</h2>
          <button type="button" className={styles.close} aria-label={t("back")} onClick={() => dialog.current?.close()}>
            <IconX size={22} />
          </button>
        </header>
        <div className={styles.tableWrap} tabIndex={0} role="region" aria-labelledby="compare-title">
          <table>
            <thead>
              <tr>
                <td />
                {products.map((p) => (
                  <th key={p.id} scope="col">
                    <NextImage src={p.thumbnail} alt="" width={96} height={96} style={{ objectFit: "contain" }} />
                    <Link href={`/product/${p.slug}` as never}>{p.title}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">{t("price")}</th>
                {products.map((p) => (
                  <td key={p.id}>
                    <Price product={p} />
                  </td>
                ))}
              </tr>
              {rows.map((key) => (
                <tr key={key}>
                  <th scope="row">{nameLabel(key)}</th>
                  {products.map((p) => (
                    <td key={p.id}>{p.specs?.[key] ? valueLabel(key, p.specs[key]) : "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </dialog>
  );
}
