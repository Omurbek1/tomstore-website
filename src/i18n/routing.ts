import { defineRouting } from "next-intl/routing";
export const routing = defineRouting({
  locales: ["ru", "en", "ky"],
  defaultLocale: "ru",
  localePrefix: "always",
  // hreflang стоит в самих страницах; в заголовке x-default вёл на другой адрес.
  alternateLinks: false,
});
