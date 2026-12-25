import { PropsWithChildren } from "react";
import { type Locale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import AppLayout from "@component/layout/main-layout";
import AntdProvider from "@lib/LazyAntdProvider";

type Props = PropsWithChildren<{ params: Promise<{ locale: string }> }>;

// AntD и все тексты — только здесь (группа store), а не глобально на витрине.
export default async function Layout({ children, params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return (
    <NextIntlClientProvider locale={locale} messages={await getMessages({ locale })}>
      <AntdProvider>
        <AppLayout>{children}</AppLayout>
      </AntdProvider>
    </NextIntlClientProvider>
  );
}
