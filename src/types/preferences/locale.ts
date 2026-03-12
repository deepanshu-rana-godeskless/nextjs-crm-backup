export type Locale = "en" | "es" | "de" | "pt" | "fr" | "es-MX";

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_OPTIONS: readonly { value: Locale; label: string; flag: string }[] = [
  { value: "en", label: "English", flag: "🇺🇸" },
  { value: "es", label: "Spanish", flag: "🇪🇸" },
  { value: "de", label: "German", flag: "🇩🇪" },
  { value: "pt", label: "Portuguese", flag: "🇵🇹" },
  { value: "fr", label: "French", flag: "🇫🇷" },
  { value: "es-MX", label: "Mexican Spanish", flag: "🇲🇽" },
] as const;
