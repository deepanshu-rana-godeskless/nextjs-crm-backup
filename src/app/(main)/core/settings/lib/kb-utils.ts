// ============================================================================
// Knowledge Base Utility Functions
// ============================================================================

/**
 * Format tags string from API (comma-separated) to array for UI
 * Trims each tag and removes empty values
 */
export function parseTags(tagString: string): string[] {
    if (!tagString) return [];
    return tagString
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);
}

/**
 * Format tags array from UI to comma-separated string for API
 */
export function formatTags(tags: string[]): string {
    return tags.map((tag) => tag.trim()).filter((tag) => tag.length > 0).join(", ");
}

/**
 * Validate URL using the provided regex pattern
 * Pattern: /^(http[s]?:\/\/){0,1}(www\.){0,1}[a-zA-Z0-9\.\-]+\.[a-zA-Z]{2,5}[\.]{0,1}/
 */
export function isValidUrl(url: string): boolean {
    if (!url) return false;
    const urlRegex =
        /^(http[s]?:\/\/){0,1}(www\.){0,1}[a-zA-Z0-9\.\-]+\.[a-zA-Z]{2,5}[\.]{0,1}/;
    return urlRegex.test(url);
}

/**
 * Detect MIME type from file and return asset_type
 * 1 = Image (jpg, png, gif, webp)
 * 4 = PDF
 * null = Invalid type
 */
export function getAssetTypeFromFile(file: File): 1 | 4 | null {
    const mimeToAssetType: Record<string, 1 | 4> = {
        "image/jpeg": 1,
        "image/png": 1,
        "image/gif": 1,
        "image/webp": 1,
        "application/pdf": 4,
    };

    return mimeToAssetType[file.type] ?? null;
}

/**
 * Check if file is valid (image or PDF)
 */
export function isValidAttachmentFile(file: File): boolean {
    return getAssetTypeFromFile(file) !== null;
}

/**
 * Get file size in MB
 */
export function getFileSizeInMB(file: File): number {
    return file.size / (1024 * 1024);
}

/**
 * Format attachment display text with name
 */
export function getAttachmentDisplay(attachment: any): string {
    if (!attachment || Object.keys(attachment).length === 0) {
        return "-";
    }
    return attachment.name || "-";
}

/**
 * Check if attachment object is empty
 */
export function isAttachmentEmpty(attachment: any): boolean {
    return !attachment || Object.keys(attachment).length === 0;
}

/**
 * Calculate serial number for KB row based on page and index
 * Example: Page 1, Index 0 = 1; Page 2, Index 0 = 21
 */
export function calculateKBSerialNumber(
    rowIndex: number,
    currentPage: number,
    pageSize: number = 20
): number {
    return (currentPage - 1) * pageSize + rowIndex + 1;
}

/**
 * Determine if attachment field should be disabled
 * Disable if user has entered a valid link
 */
export function shouldDisableAttachment(link: string): boolean {
    return link.trim().length > 0 && isValidUrl(link);
}

/**
 * Determine if link field should be disabled
 * Disable if attachment exists (not empty)
 */
export function shouldDisableLink(attachment: any): boolean {
    return !isAttachmentEmpty(attachment);
}

/**
 * Validate KB form data
 * Returns error message if validation fails, null if valid
 */
export function validateKBForm(
    name: string,
    tags: string[],
    externalLink: string,
    attachment: File | null,
    attachmentId?: number
): string | null {
    // Validate name
    if (!name || name.trim().length === 0) {
        return "Knowledge Base Name is required";
    }

    if (name.trim().length > 255) {
        return "Knowledge Base Name cannot exceed 255 characters";
    }

    // Validate tags
    if (tags.length === 0) {
        return "At least one tag is required";
    }

    // Validate link/attachment exclusivity
    const hasLink = externalLink && externalLink.trim().length > 0;
    const hasNewAttachment = attachment !== null;
    const hasExistingAttachment = attachmentId !== undefined && attachmentId !== null;

    // In edit mode with existing attachment, if no new attachment but has link, that's OK
    // In edit mode, if adding new attachment, must clear link
    // In create mode, must have either link or attachment, not both

    if (hasLink && hasNewAttachment) {
        return "Cannot have both external link and attachment. Please remove one.";
    }

    if (!hasLink && !hasNewAttachment && !hasExistingAttachment) {
        return "Either an external link or attachment is required";
    }

    // Validate link format if provided
    if (hasLink && !isValidUrl(externalLink)) {
        return "Invalid URL format. Please check and try again.";
    }

    // Validate attachment if provided
    if (hasNewAttachment && !isValidAttachmentFile(attachment)) {
        return "File type not supported. Please upload an image or PDF file.";
    }

    return null;
}

/**
 * Extract error message from API response
 * Handles fetchApi wrapped responses with nested JSON in error.message
 */
export function extractErrorMessage(response: any, defaultMsg: string = "Operation failed"): string {
    try {
        if (response?.error?.message) {
            // Try parsing if it's a JSON string (wrapped response from fetchApi)
            try {
                const parsed = JSON.parse(response.error.message);
                return parsed.msg || parsed.message || defaultMsg;
            } catch {
                // Not JSON, use directly
                return response.error.message;
            }
        }
    } catch (e) {
        console.error("Error extracting message:", e);
    }
    return defaultMsg;
}

/**
 * Check if KB has external link
 */
export function hasExternalLink(kb: any): boolean {
    return kb?.external_kb_link && kb.external_kb_link.trim().length > 0;
}

/**
 * Check if KB has attachment
 */
export function hasAttachment(kb: any): boolean {
    return kb?.attachment && Object.keys(kb.attachment).length > 0;
}

/**
 * Format date from ISO string to readable format
 */
export function formatKBDate(isoString: string): string {
    if (!isoString) return "-";
    try {
        const date = new Date(isoString);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return "-";
    }
}
