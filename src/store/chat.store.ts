import { create } from "zustand";

interface ChatStore {
  open: boolean;
  /** Текст, который ждёт в поле ввода: «Расскажите про …» с карточки товара. */
  draft: string;
  show: (draft?: string) => void;
  hide: () => void;
  takeDraft: () => string;
}

/** Открыта ли панель консультанта. Сама панель грузится при первом открытии. */
export const useChatStore = create<ChatStore>((set, get) => ({
  open: false,
  draft: "",
  show: (draft = "") => set({ open: true, draft }),
  hide: () => set({ open: false }),
  takeDraft: () => {
    const { draft } = get();
    if (draft) set({ draft: "" });
    return draft;
  },
}));
