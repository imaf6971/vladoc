import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { i18n } from "@/lib/i18n";

export function baseOptions(locale: string): BaseLayoutProps {
  return {
    i18n,
    githubUrl: "https://github.com/imaf6971/vladoc",
    nav: {
      title: "Vladoc",
    },
  };
}
