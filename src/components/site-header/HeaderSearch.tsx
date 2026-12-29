"use client";

import { FormEvent, KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { IconSearch, IconSparkles, IconX } from "@tabler/icons-react";
import { useRouter } from "@i18n/navigation";
import useCurrency from "@hook/useCurrency";
import { useSearchSuggestions } from "@hook/useSearchSuggestions";
import { buildStorefrontImageUrl } from "@utils/__api__/storefront";
import { openChat } from "@utils/openChat";
import styles from "./SiteHeader.module.css";

/** Поиск с подсказками (фото, цена) и кнопкой «Спросить». */
export default function HeaderSearch() {
  const t = useTranslations("siteHeader");
  const router = useRouter();
  const formatCurrency = useCurrency();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const { data: items, isSettled } = useSearchSuggestions(query);

  const hasQuery = query.trim().length >= 2;
  const showList = open && hasQuery && (items.length > 0 || isSettled);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const go = (path: string) => {
    setOpen(false);
    router.push(path as never);
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (active >= 0 && items[active]) return go(`/product/${items[active].slug}`);
    const q = query.trim();
    if (q) go(`/product/search/${encodeURIComponent(q)}?type=text`);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") setOpen(false);
    if (!showList || !items.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      // −1 — «ничего не выбрано» (Enter ищет по тексту), дальше по кругу.
      const size = items.length + 1;
      setActive((i) => ((i + 1 + step + size) % size) - 1);
    }
  };

  return (
    <form ref={rootRef} role="search" className={styles.search} onSubmit={submit}>
      <IconSearch size={20} stroke={2} className={styles.searchIcon} aria-hidden />
      <input
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        className={styles.searchInput}
        value={query}
        placeholder={t("searchPlaceholder")}
        aria-label={t("searchPlaceholder")}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(-1);
          setOpen(true);
        }}
      />
      {query && (
        <button
          type="button"
          className={styles.clear}
          aria-label={t("clear")}
          onClick={() => {
            setQuery("");
            rootRef.current?.querySelector("input")?.focus();
          }}
        >
          <IconX size={18} />
        </button>
      )}
      <button type="button" className={styles.ask} onClick={openChat} aria-label={t("askLabel")}>
        <IconSparkles size={18} aria-hidden />
        <span>{t("ask")}</span>
      </button>

      {showList && (
        <div className={styles.suggest}>
          {items[0]?.similar && <p className={styles.suggestNote}>{t("similar")}</p>}
          <ul id={listId} role="listbox" aria-label={t("searchPlaceholder")}>
            {items.map((item, i) => (
              <li
                key={item.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={i === active ? styles.suggestActive : undefined}
                onPointerEnter={() => setActive(i)}
                onClick={() => go(`/product/${item.slug}`)}
              >
                <Image
                  src={buildStorefrontImageUrl(item.image)}
                  alt=""
                  width={48}
                  height={48}
                  sizes="64px"
                />
                <span className={styles.suggestName}>{item.name}</span>
                <b>{formatCurrency(item.price, 0)}</b>
              </li>
            ))}
          </ul>
          {items.length ? (
            <button type="submit" className={styles.suggestAll} onPointerEnter={() => setActive(-1)}>
              {t("showAll")}
            </button>
          ) : (
            <button type="button" className={styles.suggestEmpty} onClick={() => openChat(query.trim())}>
              <IconSparkles size={18} aria-hidden />
              {t("nothing")}
            </button>
          )}
        </div>
      )}
    </form>
  );
}
