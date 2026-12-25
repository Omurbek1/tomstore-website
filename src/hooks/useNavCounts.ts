"use client";

import { useQuery } from "@tanstack/react-query";
import { useBranch } from "@context/BranchContext";

/** Счётчики разделов выбранного магазина. Пока не загрузились — null (показываем всё). */
export const useNavCounts = (enabled = true) => {
  const { branchParam } = useBranch();
  const { data } = useQuery<Record<string, number>>({
    queryKey: ["nav-counts", branchParam ?? ""],
    enabled,
    staleTime: 30 * 60_000,
    queryFn: async () => {
      const res = await fetch(branchParam ? `/api/nav-counts/${branchParam}` : "/api/nav-counts");
      if (!res.ok) throw new Error(`nav-counts ${res.status}`);
      return res.json();
    },
  });
  // Бэкенд лежал при расчёте — счётчиков мало, прятать по ним нельзя.
  return data && Object.values(data).some((n) => n > 0) ? data : null;
};
