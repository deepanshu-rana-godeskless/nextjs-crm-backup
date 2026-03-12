# Internationalization (i18n) Implementation Guide

This document describes the i18n infrastructure and how to use the tools provided to manage translations effectively.

## Overview

The CRM uses **next-intl** for client-side localization with 6 supported languages:
- 🇺🇸 English (en) - Default
- 🇪🇸 Spanish (es)
- 🇩🇪 German (de)
- 🇵🇹 Portuguese (pt)
- 🇫🇷 French (fr)
- 🇲🇽 Mexican Spanish (es-MX)

## Architecture

```
src/
├── i18n/
│   ├── config.ts                    # i18n configuration
│   ├── get-messages.ts              # Dynamic message loader
│   ├── translation-fallback.ts      # Graceful fallback system
│   ├── translation-helpers.ts       # Helper utilities
│   └── messages/
│       ├── en.json                  # English (source of truth)
│       ├── es.json
│       ├── de.json
│       ├── pt.json
│       ├── fr.json
│       └── es-MX.json
├── scripts/
│   ├── find-hardcoded-strings.ts    # Find untranslated strings
│   └── validate-translations.ts     # Validate translation completeness
└── types/preferences/
    └── locale.ts                    # Locale types
```

## Tools & Commands

### 1. 🔍 Find Hardcoded Strings

Scans the entire codebase to identify hardcoded strings that should be translated.

```bash
npm run i18n:find-strings
```

**Output:**
- Lists all potential hardcoded strings
- Shows frequency (how many places use the string)
- Shows file locations
- Filters common/technical words automatically

**Example:**
```
🔍 Scanning for hardcoded strings...
📁 Found 245 TypeScript/React files to scan
🎯 Found 3,412 potential hardcoded strings

📋 Top candidates for translation:
1. "Layout Settings" (47 occurrences)
   📍 src/app/(main)/core/_components/sidebar/layout-controls.tsx:140
   📍 src/app/(main)/core/_components/sidebar/layout-controls.tsx:145
   ... and 45 more
```

### 2. ✅ Validate Translations

Validates that all translations are complete and consistent across locales.

```bash
npm run i18n:validate
```

**Checks:**
- ✓ All keys exist in all locales
- ✓ No empty translations
- ✓ No syntax errors in JSON
- ✓ Consistent structure across locales

**Example Output:**
```
📚 Found 6 translation files
✅ Loaded en: 45 keys
✅ Loaded es: 45 keys
✅ Loaded de: 45 keys
...

🔍 Validating against reference locale: en

✅ All translations are valid!

📊 STATISTICS:
  Total Keys: 45
  Empty Translations: 0
  Missing in Locales: 0
```

### 3. 🔗 Run Both Checks

```bash
npm run i18n:check
```

Runs both find-strings and validate in sequence.

## Usage in Components

### Basic Translation

```tsx
import { useTranslations } from "next-intl";

export function MyComponent() {
  const t = useTranslations("sidebar");
  
  return (
    <h1>{t("dashboard")}</h1>  // Returns "Dashboard" in current locale
  );
}
```

### With Fallback

```tsx
import { useTranslationWithFallback } from "@/i18n/translation-fallback";

const title = useTranslationWithFallback(t, "title", "Default Title");
```

### Number & Date Formatting

```tsx
import { formatDate, formatNumber, formatCurrency } from "@/i18n/translation-helpers";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

export function MyComponent() {
  const locale = usePreferencesStore((s) => s.locale);
  
  return (
    <div>
      <p>{formatDate(new Date(), locale, "long")}</p>
      <p>{formatNumber(1234.56, locale)}</p>
      <p>{formatCurrency(99.99, locale, "USD")}</p>
    </div>
  );
}
```

### Pluralization

```tsx
import { pluralize } from "@/i18n/translation-helpers";

const count = 5;
const message = `${count} ${pluralize("item", "items", count, locale)}`;
// Output: "5 items"
```

### String Interpolation

```tsx
import { interpolate } from "@/i18n/translation-helpers";

const message = interpolate(t("greeting"), { name: "John" });
// If translation is "Hello {name}!", returns "Hello John!"
```

## Adding New Translations

### Step 1: Update English Message File

Edit `src/i18n/messages/en.json`:

```json
{
  "myfeature": {
    "title": "Feature Title",
    "description": "Feature Description",
    "button": "Click Me"
  }
}
```

### Step 2: Update Other Locales

Add the same keys to `es.json`, `de.json`, `pt.json`, `fr.json`, `es-MX.json` with translated values.

### Step 3: Validate

```bash
npm run i18n:validate
```

Should return ✅ All translations are valid!

### Step 4: Use in Component

```tsx
const t = useTranslations("myfeature");

return (
  <div>
    <h1>{t("title")}</h1>
    <p>{t("description")}</p>
    <button>{t("button")}</button>
  </div>
);
```

## Smart Fallback System

The translation system includes intelligent fallbacks:

| Scenario | Behavior |
|----------|----------|
| Missing translation in locale | Formatted key shown (e.g., "Settings Title") |
| Missing namespace | Default fallback returned |
| Invalid JSON | Logged warning, fallback used |
| Missing in all locales | Key displayed, logged to console |

**Example:**
```tsx
// If "dashboard.missing_key" doesn't exist:
t("missing_key") // Returns "Missing Key" (formatted from key)
```

## Validation Checklist

Before deploying translations:

- [ ] Run `npm run i18n:check` - all green ✅
- [ ] New features have translations in all 6 locales
- [ ] Translation keys are descriptive and lowercase with dots
- [ ] No HTML/JSX in translation files (use interpolation instead)
- [ ] Tested language switching in UI
- [ ] Tested cross-tab language sync
- [ ] Tested page reload preserves language

## Best Practices

### ✅ Do

- Use **dot notation** for namespacing: `sidebar.dashboard`, `settings.title`
- Keep English as **source of truth**
- **Validate** before committing
- Use **helper functions** for dates, numbers, currencies
- Keep translations **short and simple**
- Add **placeholders** for UI text that changes

### ❌ Don't

- Put **HTML/JSX** in translation files
- Use **generic keys** like "ok", "yes", "no"
- **Hardcode** UI strings in components
- Skip **validation** after adding translations
- Use **extremely long** strings (break into parts)

## Translation Key Structure

```
settings/        (namespace)
├── title: "Layout Settings"
├── description: "..."
├── language: "Language"
├── preset: "Preset"
└── updatingLanguage: "Updating language..."

sidebar/         (namespace)
├── dashboard: "Dashboard"
├── tickets: "Tickets"
└── analytics: "Analytics"

common/          (namespace)
├── save: "Save"
├── cancel: "Cancel"
└── error: "Something went wrong"
```

## Troubleshooting

### Missing Show Up in UI

If a translation key shows as "Settings Title" instead of the real translation:

1. **Run validation**: `npm run i18n:validate`
2. **Check the key exists**: Look in `en.json`
3. **Verify namespace**: Component uses `useTranslations("settings")`
4. **Check for typos**: Keys are case-sensitive

### Language Doesn't Switch

1. Check `localStorage` has `language_code` set
2. Run in browser console: `localStorage.getItem('language_code')`
3. Check API response: Does `/api/admin/update/language/` return `status: true`?
4. Check Zustand store: `usePreferencesStore((s) => s.locale)`

### Validation Fails

```bash
npm run i18n:validate
```

Check output for:
- **Missing keys**: Add to all locale files
- **Empty translations**: Fill in values
- **Parse errors**: Fix JSON syntax

## Performance Considerations

- Messages are **loaded on demand** per locale
- Translation cache prevents repeated lookups
- No runtime client-side parsing (all static JSON)
- Minimal bundle impact (~5KB per locale)

## Future Enhancements

Potential improvements:
- [ ] Automated translation via Google Translate API (for new keys)
- [ ] Translation management UI in settings
- [ ] Key extraction automation
- [ ] Translation coverage reporting
- [ ] RTL support (Arabic, Hebrew)
- [ ] ICU message format for complex plurals
