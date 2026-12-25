"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { IconArrowUp, IconBrandWhatsapp, IconSparkles, IconX } from "@tabler/icons-react";
import { usePathname } from "@i18n/navigation";
import ProductCard from "@component/product-card";
import { formatKgPhone, isValidKgPhone, toKgE164 } from "@utils/phoneKg";
import { useChatStore } from "../../store/chat.store";
import { useConsultant } from "./useConsultant";
import styles from "./Chat.module.css";

const STARTERS = ["study", "work", "printHome", "printOffice"] as const;
const onPhoneView = () => window.matchMedia("(max-width: 900px)").matches;
const MAX_TEXT = 1000;

/** Панель консультанта: окно в углу на компьютере, весь экран на телефоне. */
export default function ChatPanel() {
  const t = useTranslations("chat");
  const { open, hide, takeDraft } = useChatStore();
  const chat = useConsultant();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (!open) {
      if (el.open) el.close();
      return;
    }
    const draft = takeDraft();
    if (draft) setText(draft);
    // На телефоне окно закрывает страницу — модальное; на компьютере рядом
    // с чатом можно смотреть каталог.
    const phoneView = onPhoneView();
    if (!el.open) {
      if (phoneView) el.showModal();
      else el.show();
    }
    // Клавиатура телефона закрыла бы подсказки: поднимаем её только к
    // готовому вопросу.
    if (phoneView && !draft) el.focus();
    else input.current?.focus();
  }, [open, takeDraft]);

  // Перешли по карточке: на телефоне панель закрывала бы страницу товара.
  const shownPath = useRef(pathname);
  useEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    if (onPhoneView()) hide();
  }, [pathname, hide]);

  // К началу последнего ответа, а не к концу: сначала читают текст.
  useEffect(() => {
    const box = log.current;
    if (!box) return;
    const last = box.querySelector<HTMLElement>("[data-last]");
    box.scrollTo({ top: last ? last.offsetTop - 12 : box.scrollHeight });
  }, [chat.messages, chat.busy, open]);

  const ask = async (question: string) => {
    const value = question.trim();
    if (!value || chat.busy) return;
    setText("");
    if (!(await chat.send(value, trap.current?.value ?? ""))) setText(value);
    if (!onPhoneView()) input.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    void ask(text);
  };

  const submitPhone = (e: FormEvent) => {
    e.preventDefault();
    if (isValidKgPhone(phone)) void chat.leavePhone(toKgE164(phone), trap.current?.value ?? "");
  };

  const visible = chat.messages.filter((m) => m.role !== "system");
  const lastAnswer = visible.findLast((m) => m.role === "ai")?.id;
  const chips = visible.length ? chat.quick : STARTERS.map((key) => t(`starters.${key}`));
  const errorText =
    chat.error?.kind === "server" ? chat.error.text : chat.error ? t(`errors.${chat.error.kind}`) : null;

  return (
    <dialog
      ref={dialog}
      className={styles.panel}
      tabIndex={-1}
      aria-label={t("title")}
      onClose={hide}
      onKeyDown={(e) => {
        // Немодальное окно само по Esc не закрывается.
        if (e.key === "Escape") hide();
      }}
    >
      <header className={styles.head}>
        <span className={styles.avatar} aria-hidden>
          <IconSparkles size={22} />
        </span>
        <div>
          <h2>{t("title")}</h2>
          <p>{t("subtitle")}</p>
        </div>
        <a
          className={styles.managerShort}
          href={chat.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t("manager")}, WhatsApp`}
        >
          <IconBrandWhatsapp size={20} aria-hidden />
          {t("managerShort")}
        </a>
        <button type="button" className={styles.icon} aria-label={t("close")} onClick={hide}>
          <IconX size={22} />
        </button>
      </header>

      <div ref={log} className={styles.log} role="log" aria-live="polite" aria-busy={chat.busy}>
        <p className={styles.ai}>{t("hello")}</p>
        {visible.map((m) => {
          const products = (m.productIds ?? []).flatMap((id) => chat.cards[id] ?? []);
          return (
            <div key={m.id} className={styles.turn} data-last={m.id === lastAnswer && !chat.busy ? "" : undefined}>
              <p className={m.role === "client" ? styles.client : styles.ai}>{m.text}</p>
              {products.length > 0 && (
                <ul className={styles.cards} aria-label={t("products")}>
                  {products.map((product) => (
                    <li key={product.id}>
                      <ProductCard product={product} sizes="200px" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
        {chat.busy && (
          <p className={styles.typing}>
            <i /> <i /> <i />
            <span>{t("typing")}</span>
          </p>
        )}

        {chat.askPhone && !chat.busy && (
          <form className={styles.phone} onSubmit={submitPhone}>
            <label htmlFor="chat-phone">{t(`phone.${chat.askPhone}`)}</label>
            <div>
              <input
                id="chat-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+996 555 123 456"
                value={phone}
                onChange={(e) => setPhone(formatKgPhone(e.target.value))}
              />
              <button type="submit" disabled={!isValidKgPhone(phone)}>
                {t("phone.send")}
              </button>
            </div>
            <small>{t("phone.note")}</small>
          </form>
        )}
      </div>

      <footer className={styles.foot}>
        {errorText && (
          <p className={styles.error} role="alert">
            {errorText}
          </p>
        )}
        {chat.ready && !chat.busy && chips.length > 0 && (
          <div className={styles.chips}>
            {chips.map((chip) => (
              <button key={chip} type="button" onClick={() => void ask(chip)}>
                {chip}
              </button>
            ))}
          </div>
        )}
        {(chat.handoff || chat.error) && (
          <a className={styles.manager} href={chat.whatsapp} target="_blank" rel="noopener noreferrer">
            <IconBrandWhatsapp size={20} aria-hidden />
            {t("manager")}
          </a>
        )}
        <form
          className={styles.ask}
          onSubmit={(e) => {
            e.preventDefault();
            void ask(text);
          }}
        >
          {/* Ловушка для ботов: людям поле не видно. */}
          <input ref={trap} className={styles.trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden />
          <textarea
            ref={input}
            rows={1}
            maxLength={MAX_TEXT}
            value={text}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <button type="submit" aria-label={t("send")} disabled={!text.trim() || chat.busy}>
            <IconArrowUp size={22} />
          </button>
        </form>
        <p className={styles.note}>
          {t("note")}
          {chat.policyUrl && (
            <>
              {" "}
              <a href={chat.policyUrl} target="_blank" rel="noopener noreferrer">
                {t("policy")}
              </a>
            </>
          )}
        </p>
      </footer>
    </dialog>
  );
}
