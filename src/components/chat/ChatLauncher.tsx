"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { IconSparkles } from "@tabler/icons-react";
import { useChatStore } from "../../store/chat.store";
import styles from "./Chat.module.css";

const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

/** Кнопка консультанта в углу. Код панели грузится при первом открытии. */
export default function ChatLauncher() {
  const t = useTranslations("chat");
  const open = useChatStore((s) => s.open);
  const show = useChatStore((s) => s.show);
  const [used, setUsed] = useState(false);

  useEffect(() => {
    if (open) setUsed(true);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.launcher}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("open")}
        hidden={open}
        onClick={() => show()}
      >
        <IconSparkles size={26} aria-hidden />
      </button>
      {(open || used) && <ChatPanel />}
    </>
  );
}
