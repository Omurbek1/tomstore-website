"use client";

import { PropsWithChildren } from "react";
import SiteHeader from "@component/site-header";
import { Footer1 } from "@component/footer";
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
