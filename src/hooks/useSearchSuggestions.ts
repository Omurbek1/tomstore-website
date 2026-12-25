"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQueries, useQuery } from "@tanstack/react-query";
import {
  SEARCH_SUGGESTIONS_MIN_LENGTH,
  storefrontSearchSuggestionsQueryOptions,
} from "@utils/__api__/storefront";
import { searchVariants } from "@utils/searchVariants";
import { useBranch } from "@context/BranchContext";

const DEFAULT_DEBOUNCE_MS = 300;

export function useDebouncedValue<T>(value: T, delayMs = DEFAULT_DEBOUNCE_MS) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(handle);
  }, [value, delayMs]);

  return debounced;
}

export function useSearchSuggestions(
  query: string,
  debounceMs = DEFAULT_DEBOUNCE_MS,
) {
  const trimmed = query.trim();
  const debouncedQuery = useDebouncedValue(trimmed, debounceMs);
  const { branchParam, resolved } = useBranch();
  const enabled = resolved && debouncedQuery.length >= SEARCH_SUGGESTIONS_MIN_LENGTH;

  const main = useQuery({
    ...storefrontSearchSuggestionsQueryOptions(debouncedQuery, branchParam),
    enabled,
    placeholderData: enabled ? keepPreviousData : undefined,
  });

  // Ничего не нашли — пробуем другую раскладку и бренд латиницей.
  const variants = searchVariants(debouncedQuery);
  const empty = enabled && !main.isPlaceholderData && main.data?.length === 0;
  const fallback = useQueries({
    queries: variants.map((variant) => ({
      ...storefrontSearchSuggestionsQueryOptions(variant, branchParam),
      enabled: empty && variant.length >= SEARCH_SUGGESTIONS_MIN_LENGTH,
    })),
  });
  const hit = empty ? fallback.findIndex((r) => (r.data?.length ?? 0) > 0) : -1;

  return {
    data: hit >= 0 ? (fallback[hit].data ?? []) : (main.data ?? []),
    /** Запрос, по которому реально нашли (для перехода к результатам). */
    effectiveQuery: hit >= 0 ? variants[hit] : debouncedQuery,
    isSettled:
      enabled &&
      debouncedQuery === trimmed &&
      !main.isFetching &&
      !fallback.some((r) => r.isFetching),
  };
}
