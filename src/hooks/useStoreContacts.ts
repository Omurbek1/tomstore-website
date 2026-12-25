"use client";

import { useQuery } from "@tanstack/react-query";
import { useBranch } from "@context/BranchContext";
import { TOMSTORE_CONTACTS } from "@data/contacts";
import { resolveWhatsAppPhone } from "@lib/storeBrand";
import { storefrontConfigQueryOptions } from "@utils/__api__/storefront";
import { formatKgPhone } from "@utils/phoneKg";

export type StoreContacts = {
  /** Название и адрес выбранного магазина; null — основной: тексты сайта. */
  name: string | null;
  address: string | null;
  phone: string;
  phoneLabel: string;
  /** Только цифры. */
  whatsapp: string;
};

/**
 * Контакты выбранного магазина. Основной магазин — номер сайта из
 * data/contacts.ts (решение владельца 25.12.2026: в CRM у него старый). Другой —
 * свои телефон, WhatsApp и адрес из CRM; своего номера нет — номер сайта.
 */
export function useStoreContacts(): StoreContacts {
  const { branchParam, activeBranch } = useBranch();
  const config = useQuery(storefrontConfigQueryOptions()).data;
  const site = resolveWhatsAppPhone(config?.whatsappPhone);
  if (!branchParam || !activeBranch) {
    return {
      name: null,
      address: null,
      phone: TOMSTORE_CONTACTS.phone,
      phoneLabel: TOMSTORE_CONTACTS.phoneLabel,
      whatsapp: site,
    };
  }
  const { name, address, phone, whatsappPhone } = activeBranch;
  return {
    name,
    address: address || null,
    phone: phone ? `+${phone.replace(/\D/g, "")}` : TOMSTORE_CONTACTS.phone,
    phoneLabel: phone ? formatKgPhone(phone) : TOMSTORE_CONTACTS.phoneLabel,
    whatsapp: whatsappPhone || site,
  };
}
