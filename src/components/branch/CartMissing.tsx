"use client";

import { useTranslations } from "next-intl";
import { useBranch } from "@context/BranchContext";
import { useChangeCartAmount, useStoreCart } from "@hook/useCart";
import styles from "./CartMissing.module.css";

/** Товары корзины, которых нет в выбранном магазине: в заказ они не войдут. */
export default function CartMissing() {
  const t = useTranslations("branch");
  const { activeBranch } = useBranch();
  const { missing } = useStoreCart();
  const changeCartAmount = useChangeCartAmount();
  if (!missing.length) return null;

  return (
    <div className={styles.root} role="status">
      <b>{t("cartMissing", { store: activeBranch?.name ?? "" })}</b>
      <ul>
        {missing.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
      <p>{t("cartMissingText")}</p>
      <button
        type="button"
        className={styles.remove}
        onClick={() => missing.forEach((item) => changeCartAmount({ ...item, qty: 0 }))}
      >
        {t("cartRemove")}
      </button>
    </div>
  );
}
