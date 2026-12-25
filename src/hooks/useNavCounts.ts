"use client";

import { useQuery } from "@tanstack/react-query";

/** Счётчики разделов меню. Пока не загрузились — null (показываем всё). */
export const useNavCounts = () => {
  const { data } = useQuery<Record<string, number>>({
    queryKey: ["nav-counts"],
    staleTime: 30 * 60_000,
    queryFn: async () => {
      const res = await fetch("/api/nav-counts");
      if (!res.ok) throw new Error(`nav-counts ${res.status}`);
      return res.json();
    },
  });
  // Бэкенд лежал при расчёте — счётчиков мало, прятать по ним нельзя.
  return data && Object.values(data).some((n) => n > 0) ? data : null;
};
