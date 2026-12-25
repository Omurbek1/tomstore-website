import type { NextRequest } from "next/server";
import { normalizeStorefrontHost, SITE_HOST } from "@lib/siteUrl";

export const getBackendUrl = () => {
  const url = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:3000";
  return url.replace(/\/+$/, "");
};

// Секрет доверенного прокси (только серверный env). Бэкенд считает лимит
// витрины по x-storefront-client-ip, а без него доверенный прокси не режет.
const getProxySecret = () =>
  String(process.env.STOREFRONT_PROXY_SECRET || process.env.REVALIDATE_SECRET || "").trim();

const getClientIp = (request: NextRequest) => {
  const raw =
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    request.headers.get("x-real-ip") ||
    "";
  const ip = raw.trim();
  return /^[0-9a-fA-F:.]{2,45}$/.test(ip) ? ip : "";
};

// Хост сайта, с которого пришёл посетитель: по нему бэкенд выбирает компанию.
// Host (а не x-forwarded-host) — его ставит платформа, подделать нельзя.
// Значений хостов единицы → ключ кэша fetch не дробится.
export const getSiteHost = (request: NextRequest) =>
  normalizeStorefrontHost(request.headers.get("host")) ||
  normalizeStorefrontHost(request.nextUrl.host) ||
  SITE_HOST;

export const buildProxyHeaders = (request: NextRequest, withClientIp: boolean) => {
  const headers: Record<string, string> = {};
  const host = getSiteHost(request);
  if (host) headers["x-storefront-host"] = host;
  const secret = getProxySecret();
  if (secret) headers["x-storefront-proxy"] = secret;
  const ip = withClientIp ? getClientIp(request) : "";
  if (ip) headers["x-storefront-client-ip"] = ip;
  return headers;
};
