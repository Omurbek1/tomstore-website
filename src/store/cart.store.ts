"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { track } from "@utils/analytics";

export interface CartItem {
  qty: number;
  name: string;
  slug?: string;
  price: number;
  imgUrl?: string;
  id: string | number;
  /**
   * Магазин (филиал), по цене которого лежит позиция. Нет — цена магазина
   * по умолчанию. При смене магазина корзина переоценивается (CartBranchSync).
   */
  branchId?: string | null;
  /** id товара в CRM (у вида id позиции = id вида). Нет — старая позиция: id. */
  productId?: string;
  /** Вид товара (цвет/память) — заказ уходит с ним. */
  variantId?: string | null;
  /** Товар без комплекта — своя цена и своя строка корзины. */
  withoutKit?: boolean;
  /**
   * true — в выбранном магазине товара нет: в заказ и сумму не входит.
   * Нет значения — ещё не проверяли (CartBranchSync проверит).
   */
  missing?: boolean;
}

export interface CartState {
  cart: CartItem[];
}

export type CartRepriceUpdate = {
  id: string | number;
  price: number;
  branchId: string | null;
  missing: boolean;
};

interface CartStore extends CartState {
  changeCartAmount: (item: CartItem) => void;
  /** Переоценка позиций под выбранный магазин (CartBranchSync). */
  repriceItems: (updates: CartRepriceUpdate[]) => void;
  /** Очистить корзину (после оформленного заказа). */
  clearCart: () => void;
}

const CART_STORAGE_KEY = "tomstore_cart";

function changeCartAmount(cart: CartItem[], updatedItem: CartItem) {
  if (updatedItem.qty < 1) {
    return cart.filter((item) => item.id !== updatedItem.id);
  }

  const itemExists = cart.some((item) => item.id === updatedItem.id);

  if (!itemExists) {
    // Магазин известен — товар взяли из его каталога, проверять нечего.
    return [...cart, updatedItem.branchId ? { missing: false, ...updatedItem } : updatedItem];
  }

  return cart.map((item) =>
    item.id === updatedItem.id ? { ...item, ...updatedItem } : item,
  );
}

function migratePersistedCart(persistedState: unknown): CartState {
  if (Array.isArray(persistedState)) {
    return { cart: persistedState as CartItem[] };
  }

  if (
    persistedState &&
    typeof persistedState === "object" &&
    "cart" in persistedState &&
    Array.isArray((persistedState as CartState).cart)
  ) {
    return persistedState as CartState;
  }

  if (
    persistedState &&
    typeof persistedState === "object" &&
    "state" in persistedState &&
    Array.isArray((persistedState as { state?: CartState }).state?.cart)
  ) {
    return { cart: (persistedState as { state: CartState }).state.cart };
  }

  return { cart: [] };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      cart: [],

      changeCartAmount: (item) => {
        const before = get().cart.find((known) => known.id === item.id)?.qty ?? 0;
        if (item.qty > before) {
          track("add_to_cart", {
            items: [{ id: item.productId ?? item.id, name: item.name, price: item.price, qty: item.qty - before }],
          });
        }
        set((state) => ({ cart: changeCartAmount(state.cart, item) }));
      },

      clearCart: () => set({ cart: [] }),

      repriceItems: (updates) => {
        if (!updates.length) return;
        const byId = new Map(updates.map((update) => [String(update.id), update]));
        set((state) => ({
          cart: state.cart.map((item) => {
            const update = byId.get(String(item.id));
            return update
              ? { ...item, price: update.price, branchId: update.branchId, missing: update.missing }
              : item;
          }),
        }));
      },
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState) => migratePersistedCart(persistedState),
      partialize: (state) => ({ cart: state.cart }),
    },
  ),
);
