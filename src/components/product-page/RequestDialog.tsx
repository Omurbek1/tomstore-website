"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { IconCircleCheck, IconX } from "@tabler/icons-react";
import useCurrency from "@hook/useCurrency";
import {
  StorefrontRequestError,
  submitStorefrontRequest,
  type StorefrontInstallment,
} from "@utils/__api__/storefront";
import { formatKgPhone, isValidKgPhone, toKgE164 } from "@utils/phoneKg";
import styles from "./DealOptions.module.css";

export type RequestTarget = { productId: string; variantId: string | null; branchId: string | null };

type Props = {
  kind: "offer" | "installment";
  title: string;
  price: number;
  installment?: StorefrontInstallment;
  monthly: number;
  target: RequestTarget;
  slug: string;
  onClose: () => void;
};

const digits = (value: string) => value.replace(/\D/g, "").slice(0, 9);

/** Заявка менеджеру: своя цена или рассрочка. Условия сверяет сервер. */
export default function RequestDialog({ kind, title, price, installment, monthly, target, slug, onClose }: Props) {
  const t = useTranslations("productPage");
  const locale = useLocale();
  const formatCurrency = useCurrency();
  const dialog = useRef<HTMLDialogElement>(null);
  const priceInput = useRef<HTMLInputElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  // Один ключ на заявку: повтор после сбоя сети не создаст вторую.
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());
  const [offer, setOffer] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<{ field?: "price" | "phone"; text: string } | null>(null);
  const [state, setState] = useState<"form" | "sending" | "done">("form");

  useEffect(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    el.showModal();
    // Иначе фокус встанет на крестик: сразу к первому полю.
    (priceInput.current ?? phoneInput.current)?.focus();
  }, []);

  const change = (apply: () => void) => {
    apply();
    setError(null);
    setRequestKey(crypto.randomUUID());
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const offerPrice = Number(offer);
    if (kind === "offer" && !(offerPrice > 0 && offerPrice < price)) {
      setError({ field: "price", text: t("requestErrors.price", { sum: formatCurrency(price, 0) }) });
      priceInput.current?.focus();
      return;
    }
    if (!isValidKgPhone(phone)) {
      setError({ field: "phone", text: t("requestErrors.phone") });
      phoneInput.current?.focus();
      return;
    }
    setError(null);
    setState("sending");
    try {
      await submitStorefrontRequest(
        {
          type: kind,
          items: [{ productId: target.productId, variantId: target.variantId, qty: 1 }],
          ...(kind === "offer" ? { offerPrice } : { installmentId: installment?.id }),
          ...(target.branchId ? { branchId: target.branchId } : {}),
          phone: toKgE164(phone),
          source: "website",
          productUrl: `${window.location.origin}/${locale}/product/${slug}`,
          website: trap.current?.value ?? "",
        },
        { idempotencyKey: requestKey },
      );
      setState("done");
    } catch (err) {
      const status = err instanceof StorefrontRequestError ? err.status : 0;
      setError({ text: t(status === 429 ? "requestErrors.tooMany" : "requestErrors.failed") });
      setState("form");
    }
  };

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="request-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div className={styles.body}>
        <header>
          <h2 id="request-title">
            {t(state === "done" ? "requestDoneTitle" : kind === "offer" ? "offerCta" : "installment")}
          </h2>
          <button type="button" className={styles.close} aria-label={t("close")} onClick={() => dialog.current?.close()}>
            <IconX size={22} />
          </button>
        </header>

        {state === "done" ? (
          <p className={styles.done} role="status">
            <IconCircleCheck size={28} aria-hidden />
            {t(kind === "offer" ? "offerDone" : "installmentDone")}
          </p>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className={styles.product}>{title}</p>
            {kind === "offer" ? (
              <>
                <p className={styles.note}>{t("offerHint")}</p>
                <label htmlFor="request-price">{t("requestPrice")}</label>
                <input
                  ref={priceInput}
                  id="request-price"
                  inputMode="numeric"
                  autoComplete="off"
                  value={offer && Number(offer).toLocaleString("ru-RU")}
                  onChange={(e) => change(() => setOffer(digits(e.target.value)))}
                  aria-invalid={error?.field === "price"}
                  aria-describedby="request-price-hint"
                />
                <small id="request-price-hint">{t("requestPriceHint", { sum: formatCurrency(price, 0) })}</small>
              </>
            ) : (
              installment && (
                <p className={styles.note}>
                  <b>
                    {t("months", { count: installment.months })} × {formatCurrency(monthly, 0)}
                  </b>
                  <br />
                  {t("total", { sum: formatCurrency(price, 0), name: installment.name })}
                </p>
              )
            )}
            <label htmlFor="request-phone">{t("requestPhone")}</label>
            <input
              ref={phoneInput}
              id="request-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+996 555 123 456"
              value={phone}
              onChange={(e) => change(() => setPhone(formatKgPhone(e.target.value)))}
              aria-invalid={error?.field === "phone"}
              aria-describedby={error ? "request-error" : undefined}
            />
            <input ref={trap} className={styles.trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden />
            {error && (
              <p id="request-error" className={styles.error} role="alert">
                {error.text}
              </p>
            )}
            <button type="submit" className={styles.submit} disabled={state === "sending"}>
              {t(state === "sending" ? "requestSending" : "requestSend")}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
