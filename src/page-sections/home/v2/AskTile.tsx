"use client";

import type { ReactNode } from "react";
import { openChat } from "@utils/openChat";

/** Плитка, открывающая чат: единственная интерактивная часть bento-сетки. */
export default function AskTile({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={openChat}>
      {children}
    </button>
  );
}
