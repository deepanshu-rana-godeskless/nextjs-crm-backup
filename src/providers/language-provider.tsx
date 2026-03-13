// providers/language-provider.tsx
"use client";

import { useEffect, useState } from "react";
import {
  subscribeLanguage,
  getLanguageFromCookie,
  setLanguage,
  getCurrentLanguage,
} from "@/config/locales/strings";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState(getCurrentLanguage());

  useEffect(() => {
    // init from cookie
    const cookieLang = getLanguageFromCookie();
    setLanguage(cookieLang);
    setLang(cookieLang);

    // listen for changes
    return subscribeLanguage(() => {
      setLang(getCurrentLanguage());
    });
  }, []);

  // key forces remount of subtree when lang changes
  return <div key={lang}>{children}</div>;
}