/**
 * События витрины: GA4 и, если задан пиксель, Meta. Скрипты грузит
 * <Analytics/>; до их загрузки события ждут в очереди.
 */
export type AnalyticsItem = { id: string | number; name: string; price: number; qty?: number };

type EventMap = {
  view_item: { items: AnalyticsItem[] };
  add_to_cart: { items: AnalyticsItem[] };
  ask_ai: undefined;
  whatsapp_click: undefined;
  /** orderId — id заявки в CRM: по нему Meta склеит браузерное и серверное событие. */
  purchase: { items: AnalyticsItem[]; orderId?: string };
};
export type AnalyticsEvent = keyof EventMap;

const CURRENCY = "KGS";
const META_EVENTS: Record<AnalyticsEvent, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  ask_ai: "AskAI",
  whatsapp_click: "Contact",
  purchase: "Purchase",
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
  }
}

/** Google ждёт в очереди именно arguments, а не массив. */
export function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer ??= []).push(arguments);
}

export function track<E extends AnalyticsEvent>(
  event: E,
  ...[params]: EventMap[E] extends undefined ? [] : [EventMap[E]]
) {
  // Сбой счётчика не должен ломать корзину и заказ.
  try {
    const items = params?.items ?? [];
    const value = items.reduce((sum, item) => sum + item.price * (item.qty ?? 1), 0);
    const orderId = params && "orderId" in params ? params.orderId : undefined;
    gtag("event", event, {
      page_path: window.location.pathname,
      ...(params && {
        currency: CURRENCY,
        value,
        items: items.map((item) => ({
          item_id: String(item.id),
          item_name: item.name,
          price: item.price,
          quantity: item.qty ?? 1,
        })),
      }),
      ...(orderId && { transaction_id: orderId }),
    });
    window.fbq?.(
      event === "ask_ai" ? "trackCustom" : "track",
      META_EVENTS[event],
      params
        ? {
            currency: CURRENCY,
            value,
            content_type: "product",
            content_ids: items.map((item) => String(item.id)),
            contents: items.map((item) => ({ id: String(item.id), quantity: item.qty ?? 1 })),
          }
        : {},
      ...(orderId ? [{ eventID: orderId }] : []),
    );
  } catch (error) {
    console.error("[analytics]", event, error);
  }
}
