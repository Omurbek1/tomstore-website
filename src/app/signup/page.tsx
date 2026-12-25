import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "metadata.signup" });

  return {
    title: t("title"),
    description: t("description")
  };
}

// Настоящего входа ещё нет (будет по телефону с кодом): прежняя форма пускала
// с любым паролем. Адрес сохраняем, ведём в профиль.
export default async function Page() {
  redirect({ href: "/profile" as never, locale: await getLocale() });
}
