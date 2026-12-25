"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { SITE_HOST } from "@lib/siteUrl";
import { gtag, track } from "@utils/analytics";

// Запасной счётчик — только у сайта TomStore: сайт ставят и другие компании.
const GA_ID =
  process.env.NEXT_PUBLIC_GA_ID || (SITE_HOST.endsWith("tomstore.kg") ? "G-6CTD0XYMHV" : "");
const PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").replace(/\D/g, "");

const PIXEL = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${PIXEL_ID}');fbq('track','PageView');`;

/** Ссылка на чат магазина. «Поделиться» (wa.me без номера) не считаем. */
const isStoreWhatsApp = (href: string) =>
  /^https:\/\/(wa\.me\/\d|api\.whatsapp\.com\/send\?phone=\d)/.test(href);

/**
 * GA4 и пиксель Meta. Грузятся после страницы и только на боевом домене:
 * тестовые и локальные заходы статистику не портят.
 */
export default function Analytics() {
  const [live, setLive] = useState(false);

  useEffect(() => {
    gtag("js", new Date());
    gtag("config", GA_ID);
    const bare = (host: string) => host.replace(/^www\./, "");
    setLive(bare(window.location.hostname) === bare(SITE_HOST));

    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link && isStoreWhatsApp(link.href)) track("whatsapp_click");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!live) return null;
  return (
    <>
      {GA_ID && (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
      )}
      {PIXEL_ID && (
        <Script id="meta-pixel" strategy="lazyOnload" dangerouslySetInnerHTML={{ __html: PIXEL }} />
      )}
    </>
  );
}
