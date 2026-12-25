"use client";

import { useEffect, useRef, useState } from "react";

/** Карта Google весит ~350 КБ: ставим её, когда до неё почти долистали. */
export default function LazyMap({ src, title, className }: { src: string; title: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "200px" },
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className={className}>
      {near && <iframe title={title} src={src} referrerPolicy="no-referrer-when-downgrade" />}
    </div>
  );
}
