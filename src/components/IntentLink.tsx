"use client";

import type { ComponentProps } from "react";
import { Link, useRouter } from "@i18n/navigation";

type Props = Omit<ComponentProps<typeof Link>, "href" | "prefetch"> & { href: string };

/**
 * Ссылка меню, подвала и нижней панели. Обычный Link скачивает страницу, едва
 * попав на экран: на каждой странице это лишние 150+ КБ. Здесь — только когда
 * на ссылку навели или нажали.
 */
export default function IntentLink({ href, onPointerEnter, onFocus, ...props }: Props) {
  const router = useRouter();
  const warm = () => router.prefetch(href as never);
  return (
    <Link
      {...props}
      href={href as never}
      prefetch={false}
      onPointerEnter={(event) => {
        warm();
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        warm();
        onFocus?.(event);
      }}
    />
  );
}
