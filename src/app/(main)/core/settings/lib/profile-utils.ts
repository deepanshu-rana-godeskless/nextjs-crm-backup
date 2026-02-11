export function setLanguageCodeToCookie(languageCode: any): void {
    document.cookie = `language_code=${languageCode}; path=/; secure; samesite=strict`;
}

export function setTimezoneToCookie(tzName: any, tzCode: any): void {
    document.cookie = `selectedTz=${encodeURIComponent(JSON.stringify({name: tzName, code: tzCode}))}; path=/; secure; samesite=strict`;
    document.cookie = `timezone_name=${tzName}; path=/; secure; samesite=strict`;
    document.cookie = `timezone_code=${tzCode}; path=/; secure; samesite=strict`;
}