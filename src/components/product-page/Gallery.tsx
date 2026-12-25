"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { IconChevronLeft, IconChevronRight, IconPlayerPlayFilled, IconRotate360, IconX, IconZoomIn } from "@tabler/icons-react";
import NextImage from "@component/NextImage";
import Model3d from "@component/model3d/Model3d";
import Spin from "@component/spin/Spin";
import type { ProductPhoto } from "@models/product.model";
import { resolveVideoEmbed } from "./videoEmbed";
import styles from "./ProductPage.module.css";

const FALLBACK = "/assets/images/products/no-photo.webp";

type Props = { photos: ProductPhoto[]; title: string; videoUrl?: string | null; spin?: string[]; model3d?: string | null; percent: number };

/** Галерея: лента листается пальцем, по нажатию — крупное фото. */
export default function Gallery({ photos, title, videoUrl, spin, model3d, percent }: Props) {
  const t = useTranslations("productPage");
  const track = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const video = videoUrl ? resolveVideoEmbed(videoUrl) : null;
  const slides = photos.length + (video ? 1 : 0);
  const photo = photos[Math.min(index, photos.length - 1)];

  const go = (next: number) => {
    setSpinning(false);
    const el = track.current;
    if (el) el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };
  const step = (delta: number) => {
    setZoomed(false);
    setIndex((i) => (Math.min(i, photos.length - 1) + delta + photos.length) % photos.length);
  };

  return (
    <div className={styles.gallery}>
      <div className={styles.stage}>
        <div
          ref={track}
          className={styles.track}
          onScroll={(e) => {
            const next = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
            if (next !== index) {
              setIndex(next);
              setPlaying(false);
            }
          }}
        >
          {photos.map((item, i) => (
            <button
              key={`${item.medium}-${i}`}
              type="button"
              className={styles.slide}
              aria-label={`${t("zoom")} ${i + 1}`}
              onClick={() => zoom.current?.showModal()}
            >
              <NextImage
                src={item.medium}
                alt={i ? `${title}, ${t("photo", { n: i + 1 })}` : title}
                fill
                priority={i === 0}
                loading={i === 0 ? undefined : "lazy"}
                fallbackSrc={item.thumb || FALLBACK}
                sizes="(max-width: 900px) 100vw, 640px"
                style={{ objectFit: "contain" }}
              />
            </button>
          ))}
          {video && (
            <div className={styles.slide}>
              {video.type === "social-link" ? (
                <a href={video.src} target="_blank" rel="noreferrer" className={styles.play}>
                  <IconPlayerPlayFilled size={32} aria-hidden />
                  {t("video")}
                </a>
              ) : !playing ? (
                <button type="button" className={styles.play} onClick={() => setPlaying(true)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- обложка с сервера видео */}
                  {video.thumbnail && <img src={video.thumbnail} alt="" loading="lazy" />}
                  <IconPlayerPlayFilled size={32} aria-hidden />
                  {t("video")}
                </button>
              ) : video.type === "direct" ? (
                <video src={video.src} controls autoPlay playsInline />
              ) : (
                <iframe src={video.src} title={t("video")} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
              )}
            </div>
          )}
        </div>
        {/* Кадры грузим только по нажатию: 24 фото — лишний трафик остальным. */}
        {spin && spinning && <Spin frames={spin} title={title} poster={photos[0]?.medium} />}
        {/* Своя съёмка — настоящий товар, она важнее модели от ИИ. */}
        {!spin && model3d && spinning && <Model3d src={model3d} title={title} />}
        {(spin || model3d) && (
          <button type="button" className={styles.spinToggle} aria-pressed={spinning} onClick={() => setSpinning((s) => !s)}>
            {spinning ? <IconX size={20} aria-hidden /> : <IconRotate360 size={20} aria-hidden />}
            {t(spinning ? "spinClose" : "spin")}
          </button>
        )}
        {percent > 0 && !spinning && <span className={styles.badge}>−{percent}%</span>}
        {photos[0]?.medium !== FALLBACK && index < photos.length && !spinning && (
          <span className={styles.zoomHint} aria-hidden>
            <IconZoomIn size={20} />
          </span>
        )}
      </div>

      {slides > 1 && (
        <div className={styles.thumbs}>
          {photos.map((item, i) => (
            <button
              key={`${item.thumb}-${i}`}
              type="button"
              aria-label={t("photo", { n: i + 1 })}
              aria-current={!spinning && i === index}
              onClick={() => go(i)}
            >
              <NextImage src={item.thumb} alt="" width={64} height={64} sizes="64px" fallbackSrc={FALLBACK} style={{ objectFit: "contain" }} />
            </button>
          ))}
          {video && (
            <button type="button" aria-label={t("video")} aria-current={!spinning && index === photos.length} onClick={() => go(photos.length)}>
              <IconPlayerPlayFilled size={24} aria-hidden />
            </button>
          )}
        </div>
      )}

      <dialog
        ref={zoom}
        className={styles.zoom}
        aria-label={title}
        onClose={() => {
          setZoomed(false);
          go(index);
        }}
        onKeyDown={(e) => {
          if (photos.length < 2) return;
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <button type="button" className={styles.zoomClose} aria-label={t("close")} onClick={() => zoom.current?.close()}>
          <IconX size={24} />
        </button>
        <div className={styles.zoomBody} data-zoomed={zoomed || undefined}>
          {/* Крупное фото грузим как есть: оптимизатор ужал бы его под экран. */}
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo.large} alt={title} loading="lazy" onClick={() => setZoomed((z) => !z)} />
          )}
        </div>
        {photos.length > 1 && (
          <>
            <button type="button" className={styles.zoomPrev} aria-label={t("prev")} onClick={() => step(-1)}>
              <IconChevronLeft size={28} />
            </button>
            <button type="button" className={styles.zoomNext} aria-label={t("next")} onClick={() => step(1)}>
              <IconChevronRight size={28} />
            </button>
          </>
        )}
      </dialog>
    </div>
  );
}
