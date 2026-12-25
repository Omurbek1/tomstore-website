import { SITE_URL } from "@lib/siteUrl";
import { TOMSTORE_CONTACTS } from "@data/contacts";

const IS_TOMSTORE_SITE = /^https:\/\/(www\.)?tomstore\.kg$/.test(SITE_URL);

/**
 * Бренд компании сайта из /storefront/config. Сайт может стоять на домене
 * любой компании — «TomStore» только когда это сайт TomStore (или бэкенд
 * не ответил и в env сайта нет своего названия).
 */
const FALLBACK_STORE_NAME =
  (process.env.NEXT_PUBLIC_STORE_NAME || "").trim() || "TomStore";

/** Название магазина: из config; «TOMSTORE» (дефолт бэкенда) → «TomStore». */
export const resolveStoreName = (companyName?: string | null): string => {
  const name = String(companyName || "").trim();
  if (!name) return FALLBACK_STORE_NAME;
  return name.toLowerCase() === "tomstore" ? "TomStore" : name;
};

const ENV_WHATSAPP_PHONE =
  process.env.NEXT_PUBLIC_WHATSAPP_PHONE ||
  process.env.NEXT_PUBLIC_STOREFRONT_WHATSAPP_PHONE ||
  "";

/**
 * WhatsApp для заказа. Сайт TomStore — номер из src/data/contacts.ts (решение
 * владельца 25.12.2026: в CRM стоит старый). Сайты других компаний — номер из
 * config, иначе из env.
 */
export const resolveWhatsAppPhone = (configPhone?: string | null): string =>
  (IS_TOMSTORE_SITE ? TOMSTORE_CONTACTS.whatsapp : "") ||
  String(configPhone || "").replace(/\D/g, "") ||
  ENV_WHATSAPP_PHONE.replace(/\D/g, "");
