"use client";

import { type FC, type PropsWithChildren, useState } from "react";
import dynamic from "next/dynamic";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BranchProvider } from "@context/BranchContext";
import {
  STOREFRONT_DEFAULT_GC_TIME_MS,
  STOREFRONT_DEFAULT_STALE_TIME_MS,
} from "@utils/__api__/storefront";

const ReactQueryDevtools =
  process.env.NODE_ENV === "development"
    ? dynamic(
        () => import("@tanstack/react-query-devtools").then((m) => ({ default: m.ReactQueryDevtools })),
        { ssr: false },
      )
    : null;

// Глобальный провайдер витрины — только React Query, без AntD.
// AntD вынесен в отдельный файл AntdProvider.tsx, который монтируется лишь на
// маршрутах группы (store) (дашборд/чекаут/вендор), чтобы AntD не попадал
// в критический бандл страниц витрины (главная/каталог/товар).
const Provider: FC<PropsWithChildren> = ({ children }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: STOREFRONT_DEFAULT_STALE_TIME_MS,
            gcTime: STOREFRONT_DEFAULT_GC_TIME_MS,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <BranchProvider>{children}</BranchProvider>
      {ReactQueryDevtools ? <ReactQueryDevtools /> : null}
    </QueryClientProvider>
  );
};

export { Provider };
