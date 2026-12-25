"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { IconRotate360 } from "@tabler/icons-react";
import styles from "./Spin.module.css";

/** Полный оборот — примерно полтора проведения пальцем по кадру. */
const TURNS_PER_WIDTH = 0.65;

type Props = {
  frames: string[];
  title: string;
  /** Пока грузится первый кадр — обычное фото товара. */
  poster?: string;
  /** Сколько раз нажали внешнюю кнопку «Повернуть» (3D-зал). */
  turns?: number;
  zoom?: number;
};

/**
 * Настоящий товар, снятый по кругу: палец или мышь крутит, стрелки — с
 * клавиатуры. Сам не вращается: лишняя анимация греет телефон.
 */
export default function Spin({ frames, title, poster, turns = 0, zoom = 1 }: Props) {
  const t = useTranslations("spin");
  const n = frames.length;
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<(HTMLImageElement | undefined)[]>([]);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const [own, setOwn] = useState(0);
  const [ready, setReady] = useState(0);
  const [touched, setTouched] = useState(false);
  // Внешняя кнопка — на восьмую часть круга.
  const index = (((own + turns * Math.max(1, Math.round(n / 8))) % n) + n) % n;

  // Первый кадр сразу, остальные следом: по одному, чтобы не забить сеть.
  useEffect(() => {
    let live = true;
    images.current = [];
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const image = new Image();
        image.decoding = "async";
        image.onload = () => {
          if (live) {
            images.current[i] = image;
            setReady((count) => count + 1);
          }
          resolve();
        };
        // Кадр не загрузился — покажем соседний.
        image.onerror = () => resolve();
        image.src = frames[i];
      });
    const rest = async (from: number) => {
      for (let i = from; live && i < frames.length; i += 4) await load(i);
    };
    void load(0).then(() => Promise.all([rest(1), rest(2), rest(3), rest(4)]));
    return () => {
      live = false;
    };
  }, [frames]);

  const draw = useCallback(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let image: HTMLImageElement | undefined;
    for (let d = 0; !image && d <= n / 2; d++)
      image = images.current[(index + d) % n] ?? images.current[(index - d + n) % n];
    if (!image) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(el.clientWidth * dpr);
    const height = Math.round(el.clientHeight * dpr);
    if (el.width !== width) el.width = width;
    if (el.height !== height) el.height = height;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    const k = Math.min(width / image.naturalWidth, height / image.naturalHeight) * zoom;
    const w = image.naturalWidth * k;
    const h = image.naturalHeight * k;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  }, [index, n, zoom]);

  useEffect(() => draw(), [draw, ready]);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const observer = new ResizeObserver(() => draw());
    observer.observe(el);
    return () => observer.disconnect();
  }, [draw]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const from = drag.current;
    if (!from) return;
    const shift = (e.clientX - from.x) / e.currentTarget.clientWidth;
    setOwn(from.from - Math.round(shift * TURNS_PER_WIDTH * n));
    if (Math.abs(shift) > 0.03) setTouched(true);
  };
  const stop = () => {
    drag.current = null;
  };

  return (
    <div
      className={styles.spin}
      role="slider"
      tabIndex={0}
      aria-label={t("label", { title })}
      aria-valuemin={1}
      aria-valuemax={n}
      aria-valuenow={index + 1}
      aria-valuetext={t("angle", { angle: Math.round((index * 360) / n) })}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, from: own };
      }}
      onPointerMove={onMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        setOwn((i) => i + step);
        setTouched(true);
      }}
    >
      {ready === 0 && poster && (
        // eslint-disable-next-line @next/next/no-img-element -- уже загружено галереей
        <img src={poster} alt="" className={styles.poster} draggable={false} />
      )}
      <canvas ref={canvas} aria-hidden data-ready={ready > 0 || undefined} />
      {!touched && (
        <span className={styles.hint} aria-hidden>
          <IconRotate360 size={20} />
          {t(ready === 0 ? "loading" : "hint")}
        </span>
      )}
    </div>
  );
}
