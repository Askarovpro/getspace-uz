"use client";

import { createContext, useContext, useEffect } from "react";
import type { PublicLocale } from "@/lib/i18n/config";

const LocaleContext = createContext<PublicLocale>("uz");

export function LocaleProvider({
  locale,
  children,
}: {
  locale: PublicLocale;
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function usePublicLocale() {
  return useContext(LocaleContext);
}
