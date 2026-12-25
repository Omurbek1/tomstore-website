import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import type { CardProduct } from "@component/product-card";
import { useBranch } from "@context/BranchContext";
import { useStoreContacts } from "@hook/useStoreContacts";
import { track } from "@utils/analytics";
import {
  ChatError,
  sendMessage,
  sendPhone,
  startSession,
  toCards,
  type ChatMessage,
  type PhoneReason,
  type SessionResponse,
} from "./chatClient";

export type ChatFailure = { kind: "network" | "phone" } | { kind: "server"; text: string };

const failure = (error: unknown): ChatFailure =>
  error instanceof ChatError && error.status === 429 && error.message
    ? { kind: "server", text: error.message }
    : { kind: "network" };

/** Переписка с консультантом: сессия, отправка, номер телефона, WhatsApp. */
export function useConsultant() {
  const lang = useLocale() === "ky" ? "ky" : "ru";
  const { branchParam } = useBranch();
  const store = useStoreContacts();
  const session = useRef<SessionResponse | null>(null);
  const starting = useRef<Promise<SessionResponse> | null>(null);
  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [cards, setCards] = useState<Record<string, CardProduct>>({});
  const [quick, setQuick] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ChatFailure | null>(null);
  const [handoff, setHandoff] = useState(false);
  const [askPhone, setAskPhone] = useState<PhoneReason | null>(null);
  const [link, setLink] = useState<{ url?: string | null; summary?: string }>({});

  const start = useCallback(() => {
    if (session.current) return Promise.resolve(session.current);
    starting.current ??= startSession({ lang, branchId: branchParam })
      .then((next) => {
        session.current = next;
        setMessages(next.messages);
        setCards(toCards(next.cards));
        setLink({ url: next.whatsappUrl, summary: next.summary });
        return next;
      })
      .finally(() => {
        starting.current = null;
        setReady(true);
      });
    return starting.current;
  }, [branchParam, lang]);

  useEffect(() => {
    start().catch((e) => setError(failure(e)));
    // Один раз при открытии: язык и магазин дальше уходят с каждым вопросом.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** true — ответ получен; false — вопрос надо вернуть в поле ввода. */
  const send = async (text: string, website: string): Promise<boolean> => {
    const question: ChatMessage = { id: `tmp-${Date.now()}`, role: "client", text };
    const withoutQuestion = (list: ChatMessage[]) => list.filter((m) => m !== question);
    setBusy(true);
    setError(null);
    setQuick([]);
    setAskPhone(null);
    try {
      const ids = await start();
      track("ask_ai");
      setMessages((list) => [...list, question]);
      const answer = await sendMessage(ids, text, website, { lang, branchId: branchParam });
      setMessages((list) => [...withoutQuestion(list), ...answer.messages]);
      setCards((known) => ({ ...known, ...toCards(answer.cards) }));
      setQuick(answer.quick ?? []);
      setHandoff(answer.handoff);
      setAskPhone(answer.askPhone);
      if (answer.whatsappUrl) setLink({ url: answer.whatsappUrl, summary: answer.summary });
      return true;
    } catch (e) {
      setMessages(withoutQuestion);
      setError(failure(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const leavePhone = async (phone: string, website: string) => {
    if (!session.current || !askPhone) return;
    setBusy(true);
    setError(null);
    try {
      const { text } = await sendPhone(session.current, phone, askPhone, website);
      setAskPhone(null);
      if (text) {
        setMessages((list) => [...list, { id: `phone-${Date.now()}`, role: "ai", text }]);
      }
    } catch (e) {
      setError(e instanceof ChatError && e.status === 400 ? { kind: "phone" } : failure(e));
    } finally {
      setBusy(false);
    }
  };

  // Номер из CRM: там переписка сайта сама ляжет в сделку. Чат недоступен —
  // обычный номер магазина.
  const whatsapp =
    link.url ||
    `https://wa.me/${store.whatsapp}${
      link.summary ? `?text=${encodeURIComponent(link.summary)}` : ""
    }`;

  return {
    ready,
    messages,
    cards,
    quick,
    busy,
    error,
    handoff,
    askPhone,
    whatsapp,
    policyUrl: session.current?.config.policyUrl ?? null,
    send,
    leavePhone,
  };
}
