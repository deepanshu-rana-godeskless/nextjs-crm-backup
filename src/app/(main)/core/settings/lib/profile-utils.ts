export function setLanguageCodeToCookie(languageCode: any): void {
    document.cookie = `language_code=${languageCode}; path=/; secure; samesite=strict`;
}

export function setTimezoneToCookie(tzName: any, tzCode: any): void {
    document.cookie = `selectedTz=${encodeURIComponent(JSON.stringify({ name: tzName, code: tzCode }))}; path=/; secure; samesite=strict`;
    document.cookie = `timezone_name=${tzName}; path=/; secure; samesite=strict`;
    document.cookie = `timezone_code=${tzCode}; path=/; secure; samesite=strict`;
}

// src/utils/inputHelpers.ts

export const restrictNameInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const input = e.currentTarget;

    // allow navigation & editing keys
    if (
        e.ctrlKey || e.metaKey ||
        ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)
    ) return;

    // allow letters, space, hyphen, apostrophe
    if (!/[\p{L}\s'-]/u.test(e.key)) {
        e.preventDefault();
    }

    // prevent leading space
    if (e.key === " " && input.selectionStart === 0) {
        e.preventDefault();
    }

    // prevent double space
    if (
        e.key === " " &&
        input.selectionStart &&
        input.value[input.selectionStart - 1] === " "
    ) {
        e.preventDefault();
    }
};


export const cleanNamePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    setValue: any,
    fieldName: string
) => {
    e.preventDefault();

    const pastedText = e.clipboardData.getData("text");

    const cleanText = pastedText
        .replace(/[^\p{L}\s'-]/gu, "")
        .replace(/\s{2,}/g, " ")
        .trim();

    const input = e.currentTarget;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;

    const newValue =
        input.value.slice(0, start) +
        cleanText +
        input.value.slice(end);

    setValue(fieldName, newValue, {
        shouldValidate: true,
        shouldDirty: true
    });
};


export const trimNameOnBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.value = e.currentTarget.value.trim();
};
