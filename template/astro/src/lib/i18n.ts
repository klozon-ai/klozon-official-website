export type Locale = "zh" | "en";
export type PageKey = "home" | "templates" | "docs" | "skills";

export const DEFAULT_LOCALE: Locale = "zh";
export const SUPPORTED_LOCALES: readonly Locale[] = ["zh", "en"];

const uiMessages = {
  zh: {
    htmlLang: "zh-CN",
    nav: {
      home: "首页",
      templates: "模板市场",
      skills: "Agent Skills",
      docs: "使用文档",
    },
    toggleLang: "EN",
    toggleLangLabel: "切换到英文",
    themeLight: "切换到浅色模式",
    themeDark: "切换到暗黑模式",
    dataSource: "数据源",
    sourceLabels: {
      api: "Klozon API",
      mock: "本地 Mock",
    },
    footerNote: "基于 Klozon 构建 · 无头多 Agent 协同治理与跨框架极速建站底座",
    llmsLink: "llms.txt",
  },
  en: {
    htmlLang: "en",
    nav: {
      home: "Home",
      templates: "Templates",
      skills: "Agent Skills",
      docs: "Docs",
    },
    toggleLang: "中文",
    toggleLangLabel: "Switch to Chinese",
    themeLight: "Switch to light mode",
    themeDark: "Switch to dark mode",
    dataSource: "Data source",
    sourceLabels: {
      api: "Klozon API",
      mock: "Local Mock",
    },
    footerNote: "Built with Klozon · Headless multi-agent governance and cross-framework site foundation",
    llmsLink: "llms.txt",
  },
} as const;

export function resolveLocale(param?: string): Locale {
  return param === "en" ? "en" : DEFAULT_LOCALE;
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === "zh" ? "en" : "zh";
}

export function getMessages(locale: Locale) {
  return uiMessages[locale] ?? uiMessages[DEFAULT_LOCALE];
}

export function localizedPath(locale: Locale, page: PageKey): string {
  const prefix = locale === "en" ? "/en" : "";
  if (page === "home") {
    return prefix || "/";
  }
  return `${prefix}/${page}`;
}

export function getLocaleStaticPaths() {
  return [
    { params: { lang: undefined } },
    { params: { lang: "en" } },
  ];
}
