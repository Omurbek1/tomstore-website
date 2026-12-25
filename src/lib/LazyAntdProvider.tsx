"use client";

import type { PropsWithChildren } from "react";
import dynamic from "next/dynamic";

/**
 * AntD отдельным файлом. Прямой импорт в layout корзины Next приписывает общей
 * шапке, и ~100 КБ AntD скачиваются на странице товара и в каталоге.
 */
const AntdProvider = dynamic(() => import("./AntdProvider"));

export default function LazyAntdProvider({ children }: PropsWithChildren) {
  return <AntdProvider>{children}</AntdProvider>;
}
