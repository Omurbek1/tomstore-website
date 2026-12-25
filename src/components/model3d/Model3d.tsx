"use client";

import dynamic from "next/dynamic";
import { Component, Suspense, useCallback, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { IconRotate360 } from "@tabler/icons-react";
import styles from "./Model3d.module.css";

// three.js — только тому, кто нажал «3D».
const Scene = dynamic(() => import("./Scene"), { ssr: false });

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** 3D-модель товара от ИИ: крутить пальцем или мышью, приблизить — щипком. */
export default function Model3d({ src, title }: { src: string; title: string }) {
  const t = useTranslations("model3d");
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onTouch = useCallback(() => setTouched(true), []);

  return (
    <div className={styles.model} role="img" aria-label={t("label", { title })}>
      <Boundary fallback={<p className={styles.error}>{t("error")}</p>}>
        <Suspense fallback={null}>
          <Scene src={src} onReady={onReady} onTouch={onTouch} />
        </Suspense>
        {!touched && (
          <span className={styles.hint} aria-hidden>
            <IconRotate360 size={20} />
            {t(ready ? "hint" : "loading")}
          </span>
        )}
      </Boundary>
      <span className={styles.note}>{t("note")}</span>
    </div>
  );
}
