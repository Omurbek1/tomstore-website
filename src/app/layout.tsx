import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope } from "next/font/google";
import "./tokens.css";
import Analytics from "@component/Analytics";
import OrganizationJsonLd from "@component/seo/OrganizationJsonLd";

import { OG_IMAGES, SITE_URL } from "@lib/siteUrl";

// Шрифт сайта. cyrillic-ext — кыргызские ң, ө, ү. Раньше font-family не был
// задан нигде, и браузер показывал Times.
const manrope = Manrope({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  display: "swap",
  variable: "--font-manrope",
});

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";

const SITE_DESCRIPTION =
  "TomStore — интернет-магазин электроники с доставкой по всему Кыргызстану. Ноутбуки, принтеры, ПК, мониторы, гарантия и рассрочка.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TomStore — Электроника с доставкой по Кыргызстану",
    template: "%s | TomStore",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: "TomStore — Электроника с доставкой по Кыргызстану",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "TomStore",
    type: "website",
    images: OG_IMAGES,
  },
  twitter: {
    card: "summary_large_image",
    title: "TomStore — Электроника с доставкой по Кыргызстану",
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

// До первой отрисовки: язык страницы для чтения с экрана и тема без вспышки
// (неоновая тёмная, если посетитель не выбрал светлую). Ключ темы — тот же, что в store/themeStore.ts.
const BEFORE_PAINT = `(function(){var d=document.documentElement;d.lang=(location.pathname.match(/^\\/(ru|en|ky)(?=\\/|$)/)||[])[1]||"ru";d.dataset.theme="dark";try{if(localStorage.getItem("tomstore-color-scheme")==="light")d.dataset.theme="light"}catch(e){}})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const backendOrigin = (() => {
    try {
      const url = new URL(BACKEND_URL);
      return url.hostname === "127.0.0.1" || url.hostname === "localhost" ? null : url.origin;
    } catch {
      return null;
    }
  })();

  return (
    <html lang="ru" className={manrope.variable} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: "@view-transition{navigation:auto}" }} />
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
        {backendOrigin && <link rel="preconnect" href={backendOrigin} />}
        {backendOrigin && <link rel="dns-prefetch" href={backendOrigin} />}
      </head>
      <body>
        {/* Единый источник правды для Organization/LocalBusiness schema на всех страницах.
            Раньше здесь были два хардкод-объекта, дублировавшие OrganizationJsonLd
            на главной/contacts/bishkek/kyrgyzstan с расходящимися данными. */}
        <OrganizationJsonLd />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
