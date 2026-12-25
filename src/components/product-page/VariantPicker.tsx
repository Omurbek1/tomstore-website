"use client";

import useCurrency from "@hook/useCurrency";
import type { ProductVariant } from "@models/product.model";
import styles from "./ProductPage.module.css";

type Props = { variants: ProductVariant[]; selected: ProductVariant; label: string; onSelect: (id: string) => void };

/** Варианты товара (память, цвет): у каждого своя цена. */
export default function VariantPicker({ variants, selected, label, onSelect }: Props) {
  const formatCurrency = useCurrency();
  return (
    <fieldset className={styles.variants}>
      <legend>{label}</legend>
      {variants.map((variant) => (
        <label key={variant.id}>
          <input type="radio" name="variant" checked={variant.id === selected.id} onChange={() => onSelect(variant.id)} />
          <span>{variant.title}</span>
          <b>{formatCurrency(variant.price, 0)}</b>
        </label>
      ))}
    </fieldset>
  );
}
