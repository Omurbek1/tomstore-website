"use client";

import { PropsWithChildren } from "react";
import SiteHeader from "@component/site-header";
// Не из общего index: он тянет старый подвал и 60 иконок на каждую страницу.
import Footer1 from "@component/footer/footer-1/Footer1";
import MobileNavigationBar from "@component/mobile-navigation";

/** Каркас витрины: шапка, контент, подвал, нижняя панель телефона. */
export default function ShopLayout({ children }: PropsWithChildren) {
  return (
    <>
      <SiteHeader />
      <div id="content">{children}</div>
      <Footer1 />
      <MobileNavigationBar />
    </>
  );
}
