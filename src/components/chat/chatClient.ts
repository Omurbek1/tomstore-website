import { mapStorefrontProduct } from "@utils/__api__/storefront";
import type { CardProduct } from "@component/product-card";

/**
 * Чат консультанта — API CRM (/site-chat). Ключ публичный, работает только с
 * доменов из настроек виджета. Модель, поиск и проверки ответа — на сервере.
 */
const API = `${(
  process.env.NEXT_PUBLIC_BACKEND_URL || "https://tomstore-crm-backend-production.up.railway.app"
).replace(/\/+$/, "")}/site-chat`;
const KEY = process.env.NEXT_PUBLIC_SITE_CHAT_KEY || "pk_Hds3G4qA743BgqaVVQ7rfWYf";
/** Те же имена, что у прежнего виджета: переписка посетителя не теряется. */
const STORE = `tsChat:${KEY.slice(0, 12)}`;

export type PhoneReason = "installment" | "reserve" | "callback";

export type ChatMessage = {
  id: string;
  role: "client" | "ai" | "system";
  text: string;
  productIds?: string[];
};

type RawCard = Parameters<typeof mapStorefrontProduct>[0];

type Shared = {
  whatsappUrl?: string | null;
  summary?: string;
  cards?: RawCard[];
  messages: ChatMessage[];
};

export type SessionResponse = Shared & {
  sessionId: string;
  visitorId: string;
  phoneLeft?: boolean;
  config: { greeting: string | null; policyUrl: string | null };
};

export type AnswerResponse = Shared & {
  askPhone: PhoneReason | null;
  handoff: boolean;
  quick?: string[];
};

export class ChatError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(`${STORE}:${key}`);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(`${STORE}:${key}`, value);
    } catch {
      /* приватный режим — живём без памяти */
    }
  },
};

async function call<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Widget-Key": KEY },
    body: JSON.stringify(body),
    credentials: "omit",
    signal: AbortSignal.timeout(60_000),
  });
  const data = (await res.json().catch(() => null)) as (T & { message?: unknown }) | null;
  if (!res.ok || !data) {
    throw new ChatError(res.status, typeof data?.message === "string" ? data.message : "");
  }
  return data;
}

/** Метки рекламы первой страницы: попадут в сделку вместе с перепиской. */
const utm = (): Record<string, string> => {
  try {
    const saved = storage.get("utm");
    if (saved) return JSON.parse(saved) as Record<string, string>;
  } catch {
    /* битое — перечитаем */
  }
  const query = new URLSearchParams(window.location.search);
  const found = Object.fromEntries(
    ["source", "medium", "campaign", "term", "content"].flatMap((key) => {
      const value = query.get(`utm_${key}`);
      return value ? [[key, value.slice(0, 200)]] : [];
    }),
  );
  if (Object.keys(found).length) storage.set("utm", JSON.stringify(found));
  return found;
};

export type ChatContext = { lang: "ru" | "ky"; branchId?: string };

export async function startSession(context: ChatContext): Promise<SessionResponse> {
  const session = await call<SessionResponse>("session", {
    ...context,
    shop: true,
    visitorId: storage.get("visitor") || undefined,
    page: window.location.href.slice(0, 1000),
    referrer: document.referrer.slice(0, 1000) || undefined,
    utm: utm(),
  });
  storage.set("visitor", session.visitorId);
  return session;
}

type Ids = Pick<SessionResponse, "sessionId" | "visitorId">;

export const sendMessage = (ids: Ids, text: string, website: string, context: ChatContext) =>
  call<AnswerResponse>("message", {
    ...context,
    shop: true,
    sessionId: ids.sessionId,
    visitorId: ids.visitorId,
    text,
    website,
  });

export const sendPhone = (ids: Ids, phone: string, reason: PhoneReason, website: string) =>
  call<{ text?: string }>("phone", {
    sessionId: ids.sessionId,
    visitorId: ids.visitorId,
    phone,
    reason,
    website,
  });

export const toCards = (cards: RawCard[] | undefined): Record<string, CardProduct> =>
  Object.fromEntries((cards ?? []).map((card) => [card.id, mapStorefrontProduct(card)]));
