import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope } from "next/font/google";
import "./tokens.css";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import GoogleAnalytics from "@component/GoogleAnalytics";
import OrganizationJsonLd from "@component/seo/OrganizationJsonLd";

import { SITE_URL } from "@lib/siteUrl";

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
    images: [
      {
        url: `${SITE_URL}/assets/images/logo.svg`,
        width: 800,
        height: 600,
        alt: "TomStore",
      },
    ],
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
        {backendOrigin && <link rel="preconnect" href={backendOrigin} />}
        {backendOrigin && <link rel="dns-prefetch" href={backendOrigin} />}
      </head>
      <body>
        {/* Единый источник правды для Organization/LocalBusiness schema на всех страницах.
            Раньше здесь были два хардкод-объекта, дублировавшие OrganizationJsonLd
            на главной/contacts/bishkek/kyrgyzstan с расходящимися данными. */}
        <OrganizationJsonLd />
        <AntdRegistry>{children}</AntdRegistry>
        {/* Чат на сайте (CRM → Интеграции → «Чат на сайт»): ИИ по каталогу +
            переход в WhatsApp одной сделкой. Ключ публичный, работает только с
            доменов из настроек виджета. Скрипт и его обновления — с сервера CRM,
            здесь ничего менять не нужно. data-offset-mobile — над нижним меню. */}
        <script
          src="https://tomstore-crm-backend-production.up.railway.app/site-chat/widget.js"
          data-key="pk_Hds3G4qA743BgqaVVQ7rfWYf"
          data-offset-mobile="72"
          defer
        />
      </body>
    </html>
  );
}
