"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { StorefrontBonusTerms } from "@utils/__api__/storefront";
import { formatKgPhone, isValidKgPhone, toKgE164 } from "@utils/phoneKg";
import styles from "./BonusCard.module.css";

type Customer = {
  phone: string;
  bonus: { available: number; held: number; maxSpendPercent: number } | null;
  history: Array<{ id: string; type: string; amount: number; createdAt: string; expiresAt: string | null }>;
};

const TYPES = [
  "cashback_accrual",
  "cashback_spend",
  "cashback_expire",
  "referral_bonus",
  "manual_adjust",
  "refund_return",
  "partner_commission",
] as const;
type ErrorKey = "phone" | "code" | "tooMany" | "failed";

const KEY = ["customer", "me"] as const;
const number = (value: number) => value.toLocaleString("ru-RU");

const post = async (action: "code" | "verify" | "logout", body: object = {}) => {
  const response = await fetch(`/api/customer/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  const data: { retryAfterSec?: number } = (await response?.json().catch(() => null)) ?? {};
  return { ok: response?.ok ?? false, status: response?.status ?? 0, data };
};

/** Бонусы по номеру телефона. Показывает страница, если программа и вход работают. */
export default function BonusCard({ terms }: { terms: StorefrontBonusTerms }) {
  const t = useTranslations("bonuses");
  const me = useQuery({
    queryKey: KEY,
    retry: 1,
    staleTime: 0,
    queryFn: async (): Promise<Customer | null> => {
      const response = await fetch("/api/customer/me", { cache: "no-store" });
      if (!response.ok) throw new Error(`me: ${response.status}`);
      return ((await response.json()) as { customer: Customer | null }).customer;
    },
  });

  return (
    <section className={styles.card} aria-labelledby="bonuses-title">
      <h2 id="bonuses-title">{t("title")}</h2>
      {me.data ? (
        <Account customer={me.data} />
      ) : (
        <>
          <p className={styles.intro}>{t("intro", { percent: terms.percent, max: terms.maxSpendPercent })}</p>
          {me.isPending ? <p role="status" className={styles.loading}>{t("loading")}</p> : <SignIn />}
        </>
      )}
    </section>
  );
}

function SignIn() {
  const t = useTranslations("bonuses");
  const locale = useLocale();
  const client = useQueryClient();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const requestCode = async () => {
    if (busy) return;
    if (!isValidKgPhone(phone)) return setError("phone");
    setBusy(true);
    setError(null);
    const result = await post("code", { phone: toKgE164(phone), lang: locale });
    setBusy(false);
    if (!result.ok) return setError(result.status === 429 ? "tooMany" : "failed");
    setCode("");
    setSent(true);
    setWait(result.data.retryAfterSec ?? 60);
  };

  const verify = async () => {
    if (busy) return;
    if (code.length !== 6) return setError("code");
    setBusy(true);
    setError(null);
    const result = await post("verify", { phone: toKgE164(phone), code });
    setBusy(false);
    if (!result.ok)
      return setError(result.status === 429 ? "tooMany" : result.status === 400 ? "code" : "failed");
    await client.invalidateQueries({ queryKey: KEY });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void (sent ? verify() : requestCode());
  };

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {sent ? (
        <>
          <p role="status">{t("sent", { phone })}</p>
          <label htmlFor="bonus-code">{t("code")}</label>
          <input
            key="code"
            id="bonus-code"
            className={styles.code}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              setError(null);
            }}
            aria-invalid={error === "code"}
            aria-describedby={error ? "bonus-error" : undefined}
          />
        </>
      ) : (
        <>
          <label htmlFor="bonus-phone">{t("phone")}</label>
          <input
            key="phone"
            id="bonus-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+996 555 123 456"
            value={phone}
            onChange={(e) => {
              setPhone(formatKgPhone(e.target.value));
              setError(null);
            }}
            aria-invalid={error === "phone"}
            aria-describedby={error ? "bonus-error" : undefined}
          />
        </>
      )}
      {error && (
        <p id="bonus-error" className={styles.error} role="alert">
          {t(`errors.${error}`)}
        </p>
      )}
      <button type="submit" className={styles.primary} disabled={busy}>
        {t(sent ? "signIn" : "getCode")}
      </button>
      {sent && (
        <div className={styles.links}>
          <button type="button" disabled={wait > 0 || busy} onClick={() => void requestCode()}>
            {wait > 0 ? t("resendIn", { sec: wait }) : t("resend")}
          </button>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              setError(null);
            }}
          >
            {t("change")}
          </button>
        </div>
      )}
    </form>
  );
}

function Account({ customer }: { customer: Customer }) {
  const t = useTranslations("bonuses");
  const client = useQueryClient();
  const [failed, setFailed] = useState(false);
  const { bonus, history } = customer;
  const date = (iso: string) =>
    new Date(iso).toLocaleDateString("ru-RU", { timeZone: "Asia/Bishkek", day: "2-digit", month: "2-digit", year: "numeric" });

  const signOut = async () => {
    const { ok } = await post("logout");
    setFailed(!ok);
    if (ok) client.setQueryData(KEY, null);
  };

  return (
    <>
      {bonus ? (
        <>
          <p className={styles.balance}>
            <span>{t("available")}</span>
            <b>{number(bonus.available)}</b>
          </p>
          {bonus.held > 0 && <p className={styles.muted}>{t("held", { sum: number(bonus.held) })}</p>}
          <h3>{t("history")}</h3>
          {history.length ? (
            <ul className={styles.history}>
              {history.map((row) => (
                <li key={row.id}>
                  <span>
                    {t(`types.${TYPES.find((type) => type === row.type) ?? "other"}`)}
                    <small>
                      {date(row.createdAt)}
                      {row.expiresAt && `, ${t("until", { date: date(row.expiresAt) })}`}
                    </small>
                  </span>
                  <b data-plus={row.amount > 0 || undefined}>
                    {row.amount > 0 ? "+" : "−"}
                    {number(Math.abs(row.amount))}
                  </b>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>{t("empty")}</p>
          )}
        </>
      ) : (
        <p>{t("none")}</p>
      )}
      {failed && (
        <p className={styles.error} role="alert">
          {t("errors.failed")}
        </p>
      )}
      <div className={styles.links}>
        <span className={styles.muted}>{formatKgPhone(customer.phone)}</span>
        <button type="button" onClick={() => void signOut()}>
          {t("signOut")}
        </button>
      </div>
    </>
  );
}
