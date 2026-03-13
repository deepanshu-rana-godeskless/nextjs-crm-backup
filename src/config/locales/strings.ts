// strings.ts
import { en } from "./en";
import { de } from "./de";
import { fr } from "./fr";
import { es } from "./es";
import { pt } from "./pt";

export type Lang = "en" | "es" | "pt" | "de" | "fr";
export type LanguageCode = "en" | "es" | "pt" | "de" | "fr";

const languages = { en, de, fr, es, pt };

let currentLang: Lang = "en";

const listeners = new Set<() => void>();

export const getCurrentLanguage = () => currentLang;

export const setLanguage = (lang: Lang) => {
  currentLang = lang;
  listeners.forEach((l) => l());
};

export const subscribeLanguage = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener); // return void
  };
};

export const getLanguageFromCookie = (): Lang => {
  if (typeof document === "undefined") return "en";
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("language_code="));
  return (match?.split("=")[1] as Lang) || "en";
};

export const strings = new Proxy(en, {
  get(_, prop: keyof typeof en) {
    const langPack = languages[currentLang];
    return (langPack && prop in langPack ? langPack[prop] : en[prop]);
  },
});