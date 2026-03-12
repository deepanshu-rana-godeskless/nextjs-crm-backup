# i18n Scripts & Tools

Quick reference for the internationalization automation tools.

## Available Scripts

### `npm run i18n:find-strings`

🔍 **Scan for hardcoded strings in the entire codebase**

Identifies:
- JSX text content (`>Text<`)
- Element attributes (placeholder, title, alt, aria-label)
- Toast/notification messages
- Button labels

Filters out:
- URLs, emails, file paths
- Version numbers, hex colors
- Common English words (the, and, or, etc.)
- Strings shorter than 3 characters

**Output:** Top 50 candidates sorted by frequency

**Time:** ~5-10 seconds for full scan

---

### `npm run i18n:validate`

✅ **Validate translation file completeness**

Checks:
- All keys exist in all locales (en, es, de, pt, fr, es-MX)
- No empty/missing translations
- No JSON syntax errors
- Consistent key structure

**Output:** 
- ✅ All translations valid OR
- ❌ Errors/warnings with details and line numbers

**Exit codes:**
- `0` = Valid, can deploy
- `1` = Errors found, fix before deploying

---

### `npm run i18n:check`

🔗 **Run both find-strings and validate**

Equivalent to:
```bash
npm run i18n:find-strings && npm run i18n:validate
```

**Time:** ~10-20 seconds total

---

## Workflow for Adding Translations

### 1️⃣ Find New Strings

```bash
npm run i18n:find-strings
```

Look for frequently used hardcoded strings.

### 2️⃣ Add to English Translation

Edit `src/i18n/messages/en.json`:

```json
{
  "myfeature": {
    "title": "My Feature Title",
    "description": "My description"
  }
}
```

### 3️⃣ Translate to Other Locales

Update `es.json`, `de.json`, `pt.json`, `fr.json`, `es-MX.json` with translations.

### 4️⃣ Validate

```bash
npm run i18n:validate
```

### 5️⃣ Update Component

Remove hardcoded strings, use translations:

```tsx
const t = useTranslations("myfeature");
return <h1>{t("title")}</h1>;
```

### 6️⃣ Test

- Test language switching
- Test page reload
- Verify no console warnings

---

## Key Features

| Feature | Benefit |
|---------|---------|
| **Intelligent filtering** | Reduces noise, only shows genuine UI strings |
| **Frequency sorting** | See most important strings first |
| **Structure validation** | Catch missing translations before production |
| **Graceful fallbacks** | When translation missing, shows formatted key instead of error |
| **Smart locale mapping** | Handles locale-specific formatting (dates, numbers, currency) |

---

## Examples

### Example 1: Find Settings Strings

```bash
$ npm run i18n:find-strings

🎯 Found 1,245 potential hardcoded strings

1. "Layout Settings" (12 occurrences)
2. "Customize your dashboard layout" (8)
3. "Theme Mode" (6)
...
```

### Example 2: Validate Translations

```bash
$ npm run i18n:validate

✅ Loaded en: 45 keys
✅ Loaded es: 45 keys
❌ de: Missing 2 keys
❌ de: Empty translation for "settings.title"

❌ Validation failed
```

**Fix:**
1. Add missing keys to `de.json`
2. Fill in empty values
3. Run `npm run i18n:validate` again

---

## Integration with CI/CD

Add to your CI pipeline:

```yaml
# .github/workflows/validate-i18n.yml
name: i18n Validation
on: [pull_request]
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run i18n:validate
```

This ensures no PRs merge with incomplete translations.

---

## Troubleshooting

### "Command not found" Error

Make sure you're in the project root:

```bash
cd /Users/deepanshuranagodesklessinc./Desktop/NextJS-GD-CRM
npm run i18n:validate
```

### Validation Shows Many Errors

The most common issue is **missing translations in non-English locales**.

Fix:
1. Check which locale has errors
2. Open that JSON file
3. Add missing keys with translations
4. Run validation again

### Find Strings Reports Too Much Noise

This usually means lots of hardcoded strings exist. This is actually helpful - it shows all the work to do!

Prioritize by:
1. Frequency (top strings appear most)
2. Visibility (headers, buttons matter more than internal text)
3. Component (sidebar, settings are high-value)

---

## Performance Notes

- **Find strings:** Scans 200+ files, completes in ~5-10 seconds
- **Validate:** Parses 6 JSON files, completes in <1 second
- **Combined:** `npm run i18n:check` takes ~15 seconds
- No impact on build time or runtime performance

---

## Next Steps

After scaffolding, do this in order:

1. [ ] Run `npm run i18n:find-strings` — see what needs translation
2. [ ] Add top 20 strings to all 6 message files
3. [ ] Run `npm run i18n:validate` — confirm they're correct
4. [ ] Update components to use `useTranslations()`
5. [ ] Test language switching in UI
6. [ ] Add to CI/CD pipeline

For detailed guidance, see [I18N_GUIDE.md](../../I18N_GUIDE.md)
