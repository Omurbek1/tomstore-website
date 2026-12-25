import { useChatStore } from "../store/chat.store";

/** Открывает консультанта; draft — готовый вопрос в поле ввода. */
export const openChat = (draft?: unknown) =>
  // Ставится и прямо в onClick — тогда сюда приходит событие, а не вопрос.
  useChatStore.getState().show(typeof draft === "string" ? draft : "");
