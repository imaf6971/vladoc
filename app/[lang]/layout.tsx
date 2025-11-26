import { RootProvider } from "fumadocs-ui/provider/next";
import { defineI18nUI } from "fumadocs-ui/i18n";
import { i18n } from "@/lib/i18n";
import { LangScript } from "./lang-script";

const { provider } = defineI18nUI(i18n, {
  translations: {
    ru: {
      displayName: "Русский",
      search: "Поиск",
      chooseLanguage: "Выбрать язык",
      nextPage: "Следующая страница",
      previousPage: "Предыдущая страница",
      toc: "Содержание",
    },
    en: {
      displayName: "English",
    },
  },
});

export default async function Layout({
  params,
  children,
}: Readonly<{
  params: Promise<{ lang: string }>;
  children: React.ReactNode;
}>) {
  const { lang } = await params;

  return (
    <>
      <LangScript />
      <RootProvider i18n={provider(lang)}>{children}</RootProvider>
    </>
  );
}
