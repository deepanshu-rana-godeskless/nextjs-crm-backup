type WhiteLabelAsset = {
    name?: string;
    link?: string;
    checklist_scr_border_color?: string;
    checklist_scr_border_width?: number;
};

export const formatWhiteLabelData = (
    data?: WhiteLabelAsset[]
): Record<string, string | number> => {
    if (!data?.length) return {};

    const result: Record<string, string | number> = Object.create(null);

    for (const item of data) {
        if (!item) continue;

        const {
            name,
            link,
            checklist_scr_border_color,
            checklist_scr_border_width,
        } = item;

        if (name) {
            const key = name.replace(/\.[^/.]+$/, "");
            result[key] = link ?? "";
        } else if (link) {
            result.link = link;
        }

        if (checklist_scr_border_color)
            result.checklist_scr_border_color = checklist_scr_border_color;

        if (checklist_scr_border_width != null)
            result.checklist_scr_border_width = checklist_scr_border_width;
    }

    return result;
};

/**
 * Validate hex color code
 */
export function isValidHexColor(hex?: string): boolean {
    if (!hex || typeof hex !== "string") return false;
    const sanitized = hex.replace("#", "").toUpperCase();
    return /^[0-9A-F]{6}$/.test(sanitized);
}

export function setWhiteLabelDataToSessionStorage(data: any, companyName: string) {
    const stored = JSON.parse(sessionStorage.getItem('whitelabel') ?? '{}')
    stored.company_name = companyName;
    stored.admin_files = stored.admin_files?.map((item: any) => ({
        ...item,
        link: data[item.type] ?? item.link
    }))

    sessionStorage.setItem('whitelabel', JSON.stringify(stored))
}