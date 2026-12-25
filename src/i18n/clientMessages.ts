import type { AbstractIntlMessages } from "next-intl";

/**
 * Тексты, которых нет в общей витрине: их берёт сервер либо отдельные разделы
 * (корзина и кабинет, 3D-зал) — у них свой NextIntlClientProvider со всеми
 * текстами. Остальные тексты лежат в HTML каждой страницы, поэтому лишнее убираем.
 */
const NOT_IN_SHELL = [
  "LocaleLayout",
  "metadata",
  "auth",
  "home",
  "search",
  "shops",
  "topbar",
  "dashboard",
  "bonuses",
  "hall",
];

export function shellMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  const shell = Object.fromEntries(
    Object.entries(messages).filter(([key]) => !NOT_IN_SHELL.includes(key)),
  );
  // Мини-корзина в шапке берёт только checkout.cart.
  const checkout = messages.checkout as AbstractIntlMessages | undefined;
  if (checkout) shell.checkout = { cart: checkout.cart };
  return shell;
}
