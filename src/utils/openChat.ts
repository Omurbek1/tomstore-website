import { TOMSTORE_CONTACTS } from "@data/contacts";

/**
 * Открывает чат сайта (виджет CRM, shadow DOM в [data-ts-chat]). Виджета нет —
 * не загрузился или заблокирован — ведём в WhatsApp, чтобы кнопка «Спросить»
 * никогда не молчала. На этапе ИИ-консультанта заменим своей панелью.
 */
export const openChat = () => {
  const root = document.querySelector("[data-ts-chat]")?.shadowRoot;
  const panel = root?.querySelector(".panel");
  const button = root?.querySelector<HTMLButtonElement>(".btn");
  if (!root || !button) {
    window.open(`https://wa.me/${TOMSTORE_CONTACTS.whatsapp}`, "_blank", "noopener");
    return;
  }
  // Панель уже открыта — повторный клик по кнопке виджета её бы закрыл.
  if (panel && !panel.classList.contains("hidden")) return;
  button.click();
};
