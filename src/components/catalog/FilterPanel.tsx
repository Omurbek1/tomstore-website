"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useSpecs } from "@hook/useSpecs";
import type { StorefrontCatalogFilters } from "@utils/__api__/storefront";
import { splitValues, type FilterKey, type Filters } from "./useCatalogFilters";
import styles from "./Catalog.module.css";

const VISIBLE = 6;
/** Товарам без бренда CRM ставит название магазина — это не бренд. */
const NOT_A_BRAND = "tomstore";
const spaced = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");

type Option = { value: string; label: string; count: number };

type Props = {
  data?: StorefrontCatalogFilters;
  /** Выбор посетителя поверх условий раздела. */
  selected: Filters;
  /** Условия самого раздела («Цветные принтеры») — снять нельзя. */
  locked: Filters;
  onChange: (patch: Partial<Record<FilterKey, string | undefined>>) => void;
};

function Group({ title, options, selected, locked, onToggle }: { title: string; options: Option[]; selected: string[]; locked: string[]; onToggle: (value: string) => void }) {
  const t = useTranslations("catalogPage");
  const [open, setOpen] = useState(false);
  const shown = open ? options : options.filter((o, i) => i < VISIBLE || selected.includes(o.value));

  return (
    <fieldset className={styles.group}>
      <legend>{title}</legend>
      {shown.map((option) => {
        const checked = selected.includes(option.value);
        return (
          <label key={option.value} className={styles.check} data-off={!option.count && !checked ? "" : undefined}>
            <input
              type="checkbox"
              checked={checked}
              disabled={locked.includes(option.value) || (!option.count && !checked)}
              onChange={() => onToggle(option.value)}
            />
            <span>{option.label}</span>
            <em>{option.count}</em>
          </label>
        );
      })}
      {options.length > VISIBLE && (
        <button type="button" className={styles.textButton} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t("less") : t("more", { n: options.length - VISIBLE })}
        </button>
      )}
    </fieldset>
  );
}

function PriceInputs({ min, max, hint, onChange }: { min?: string; max?: string; hint: [number, number]; onChange: Props["onChange"] }) {
  const t = useTranslations("catalogPage");
  const field = (key: "minPrice" | "maxPrice", value: string | undefined, label: string, placeholder: number) => (
    <label className={styles.priceField}>
      <span>{label}</span>
      <input
        // Сброс фильтров меняет value извне — поле пересоздаётся.
        key={value ?? ""}
        type="text"
        inputMode="numeric"
        defaultValue={value}
        placeholder={placeholder ? spaced(placeholder) : ""}
        onBlur={(e) => {
          const digits = e.target.value.replace(/\D/g, "");
          if (digits !== (value ?? "")) onChange({ [key]: digits || undefined });
          // Стёрли границу самого раздела — она остаётся в силе.
          if (!digits && value) e.target.value = value;
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
    </label>
  );
  return (
    <div className={styles.priceRow}>
      {field("minPrice", min, t("from"), hint[0])}
      {field("maxPrice", max, t("to"), hint[1])}
    </div>
  );
}

/** Фильтры раздела: только группы, для которых в каталоге есть данные. */
export default function FilterPanel({ data, selected, locked, onChange }: Props) {
  const t = useTranslations("catalogPage");
  const { valueLabel, nameLabel } = useSpecs();
  if (!data) return null;

  const toggle = (key: FilterKey) => (value: string) => {
    const values = splitValues(selected[key]);
    const next = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
    onChange({ [key]: next.join(",") || undefined });
  };

  const switches = [
    { key: "stock" as const, label: t("inStock"), count: data.inStockCount ?? 0 },
    { key: "discount" as const, label: t("discount"), count: data.discountCount ?? 0 },
  ].filter((s) => s.count > 0 || selected[s.key]);

  const brands = data.brands
    .filter((b) => b.slug !== NOT_A_BRAND)
    .map((b) => ({ value: b.slug, label: b.name, count: b.totalProducts }));

  return (
    <>
      {switches.length > 0 && (
        <div className={styles.group}>
          {switches.map(({ key, label, count }) => (
            <label key={key} className={styles.switch}>
              <span>{label}</span>
              <em>{count}</em>
              <input
                type="checkbox"
                role="switch"
                checked={selected[key] === "1"}
                onChange={(e) => onChange({ [key]: e.target.checked ? "1" : undefined })}
              />
            </label>
          ))}
        </div>
      )}

      <fieldset className={styles.group}>
        <legend>{t("price")}</legend>
        <PriceInputs
          min={selected.minPrice}
          max={selected.maxPrice}
          hint={[data.minPrice, data.maxPrice]}
          onChange={onChange}
        />
        {!!data.priceRanges?.length && (
          <div className={styles.ranges}>
            {data.priceRanges.map(({ min, max, count }) => {
              const active = selected.minPrice === (min ? String(min) : undefined) && selected.maxPrice === (max ? String(max) : undefined);
              const label = !min
                ? t("upTo", { v: spaced(max ?? 0) })
                : !max
                  ? t("over", { v: spaced(min) })
                  : `${spaced(min)} – ${spaced(max)}`;
              return (
                <button
                  key={`${min}-${max}`}
                  type="button"
                  aria-pressed={active}
                  className={styles.range}
                  onClick={() =>
                    onChange(
                      active
                        ? { minPrice: undefined, maxPrice: undefined }
                        : { minPrice: min ? String(min) : undefined, maxPrice: max ? String(max) : undefined },
                    )
                  }
                >
                  {label} <em>{count}</em>
                </button>
              );
            })}
          </div>
        )}
      </fieldset>

      {brands.length > 1 && (
        <Group title={t("brand")} options={brands} selected={splitValues(selected.brand)} locked={splitValues(locked.brand)} onToggle={toggle("brand")} />
      )}
      {data.facets?.map(({ key, options }) => (
        <Group
          key={key}
          title={nameLabel(key)}
          options={options.map((o) => ({ ...o, label: valueLabel(key, o.value) }))}
          selected={splitValues(selected[key as FilterKey])}
          locked={splitValues(locked[key as FilterKey])}
          onToggle={toggle(key as FilterKey)}
        />
      ))}
    </>
  );
}
