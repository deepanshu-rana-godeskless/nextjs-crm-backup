/**
 * Smart translation helpers for consistent i18n handling
 * Provides utilities for safe namespace access, formatting, and caching
 */

import type { Locale } from "@/types/preferences/locale";

/**
 * Safe namespace accessor
 * Prevents errors when accessing nested translation keys
 */
export function getTranslationNamespace(
  messages: Record<string, any>,
  namespace: string,
  defaultValue: Record<string, string> = {}
): Record<string, string> {
  if (!messages || !(namespace in messages)) {
    console.warn(
      `[i18n] Translation namespace "${namespace}" not found, using defaults`
    );
    return defaultValue;
  }
  return messages[namespace] || defaultValue;
}

/**
 * Pluralization helper
 * Smart pluralization for different locales
 * Usage: pluralize("item", "items", count)
 */
export function pluralize(
  singular: string,
  plural: string,
  count: number,
  locale: Locale = "en"
): string {
  // French, German, Portuguese: use singular for 0 and 1
  if (["fr", "de", "pt"].includes(locale)) {
    return count <= 1 ? singular : plural;
  }

  // Spanish and Mexican Spanish: typically use singular for 1
  if (["es", "es-MX"].includes(locale)) {
    return count === 1 ? singular : plural;
  }

  // English default: use singular for 1, plural otherwise
  return count === 1 ? singular : plural;
}

/**
 * Date formatter for locale-specific formatting
 */
export function formatDate(
  date: Date,
  locale: Locale,
  format: "short" | "long" = "short"
): string {
  const options: Intl.DateTimeFormatOptions =
    format === "short"
      ? { year: "numeric", month: "2-digit", day: "2-digit" }
      : { year: "numeric", month: "long", day: "numeric", weekday: "long" };

  // Map our locales to BCP 47 language tags
  const localeMap: Record<Locale, string> = {
    en: "en-US",
    es: "es-ES",
    "es-MX": "es-MX",
    de: "de-DE",
    pt: "pt-PT",
    fr: "fr-FR",
  };

  try {
    return new Intl.DateTimeFormat(localeMap[locale], options).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

/**
 * Number formatter for locale-specific formatting
 */
export function formatNumber(
  num: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions
): string {
  const localeMap: Record<Locale, string> = {
    en: "en-US",
    es: "es-ES",
    "es-MX": "es-MX",
    de: "de-DE",
    pt: "pt-PT",
    fr: "fr-FR",
  };

  try {
    return new Intl.NumberFormat(localeMap[locale], options).format(num);
  } catch {
    return num.toString();
  }
}

/**
 * Currency formatter for locale-specific formatting
 */
export function formatCurrency(
  amount: number,
  locale: Locale,
  currency: string = "USD"
): string {
  const localeMap: Record<Locale, string> = {
    en: "en-US",
    es: "es-ES",
    "es-MX": "es-MX",
    de: "de-DE",
    pt: "pt-PT",
    fr: "fr-FR",
  };

  try {
    return new Intl.NumberFormat(localeMap[locale], {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

/**
 * String interpolation for translations
 * Replaces {key} placeholders with values
 * Usage: interpolate("Hello {name}!", { name: "John" })
 */
export function interpolate(
  template: string,
  variables: Record<string, string | number>
): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`{${key}}`, "g"), String(value));
  }
  return result;
}

/**
 * Translation cache for performance
 * Useful if you need to cache translations to avoid repeated lookups
 */
export class TranslationCache {
  private cache: Map<string, string> = new Map();
  private maxSize: number;

  constructor(maxSize: number = 1000) {
    this.maxSize = maxSize;
  }

  set(key: string, value: string): void {
    // Simple LRU: remove oldest if cache is full
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }

  get(key: string): string | undefined {
    return this.cache.get(key);
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  clear(): void {
    this.cache.clear();
  }

  getStats(): { size: number; maxSize: number } {
    return { size: this.cache.size, maxSize: this.maxSize };
  }
}

export const translationCache = new TranslationCache();
