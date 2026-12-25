import { type NextRequest, NextResponse } from "next/server";
import { buildProxyHeaders, getBackendUrl } from "@lib/storefrontProxy";

/**
 * Вход покупателя по коду из WhatsApp. Ключ сессии живёт только в
 * HttpOnly-cookie: скрипты страницы его не видят, в ответ он не попадает.
 */
const COOKIE = "tomstore_customer";
const COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: "lax", path: "/api/customer" } as const;
const NO_STORE = { "Cache-Control": "no-store" };
const MAX_BODY = 1024;

type Context = { params: Promise<{ action: string }> };

const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });

const callBackend = (request: NextRequest, action: string, init: { method: "GET" | "POST"; body?: string }) =>
  fetch(`${getBackendUrl()}/storefront/customer/${action}`, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...buildProxyHeaders(request, true),
      "x-customer-token": request.cookies.get(COOKIE)?.value ?? "",
    },
  });

/** Форма на чужом сайте не должна входить или выходить за посетителя. */
const isForeign = (request: NextRequest) => {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
};

export async function GET(request: NextRequest, { params }: Context) {
  if ((await params).action !== "me") return reply({ error: "Not found" }, 404);
  // Не вошёл — обычное состояние страницы, а не ошибка.
  if (!request.cookies.get(COOKIE)?.value) return reply({ customer: null });
  try {
    const response = await callBackend(request, "me", { method: "GET" });
    if (response.status === 401) {
      const out = reply({ customer: null });
      out.cookies.set(COOKIE, "", { ...COOKIE_OPTIONS, maxAge: 0 });
      return out;
    }
    if (!response.ok) return reply({ error: "Backend request failed" }, 502);
    return reply({ customer: await response.json() });
  } catch {
    return reply({ error: "Failed to reach backend" }, 502);
  }
}

export async function POST(request: NextRequest, { params }: Context) {
  const { action } = await params;
  if (!["code", "verify", "logout"].includes(action)) return reply({ error: "Not found" }, 404);
  if (isForeign(request)) return reply({ error: "Forbidden" }, 403);

  const body = await request.text();
  if (body.length > MAX_BODY) return reply({ error: "Payload too large" }, 413);

  try {
    const response = await callBackend(request, action, { method: "POST", body: body || "{}" });
    const data: unknown = await response.json().catch(() => ({}));

    if (action === "logout") {
      // Сервер не ответил — ключ там ещё жив: выход не подтверждаем.
      if (!response.ok) return reply({ error: "Backend request failed" }, 502);
      const out = reply({ ok: true });
      out.cookies.set(COOKIE, "", { ...COOKIE_OPTIONS, maxAge: 0 });
      return out;
    }
    if (!response.ok) return reply({ error: "Request failed" }, response.status);
    if (action === "code") return reply(data);

    const { token, expiresInSec } = data as { token?: string; expiresInSec?: number };
    if (!token || !expiresInSec) return reply({ error: "Backend request failed" }, 502);
    const out = reply({ ok: true });
    out.cookies.set(COOKIE, token, { ...COOKIE_OPTIONS, maxAge: expiresInSec });
    return out;
  } catch {
    return reply({ error: "Failed to reach backend" }, 502);
  }
}
