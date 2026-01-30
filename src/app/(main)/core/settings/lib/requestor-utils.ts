// ============================================================================
// Requestor Utility Functions
// ============================================================================

"use client";

import { RequestorUser, RequestorItem } from "../types/requestor";

/**
 * Get CRM type from localStorage
 * Used to determine if CRM is "GoDeskless" for showing Actions column
 */
export function getCrmType(): string | undefined {
    if (typeof window === "undefined") return;

    try {
        return JSON.parse(localStorage.getItem("client_info") || "{}")?.crm_type;
    } catch {
        return undefined;
    }
}

/**
 * Format ISO 8601 date to readable format
 * Example: "2025-12-17T10:24:46.755951Z" → "Dec 17, 2025"
 */
export function formatRequestorDate(isoDate: string): string {
    if (!isoDate) return "-";
    
    try {
        const date = new Date(isoDate);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return "-";
    }
}

/**
 * Get display name for a requestor user
 * Falls back to email if full_name is not available
 */
export function getRequestorDisplayName(user?: RequestorUser): string {
    if (!user) return "Unknown";
    if (user.full_name && user.full_name.trim()) return user.full_name;
    if (user.email && user.email.trim()) return user.email;
    return "Unknown";
}

/**
 * Calculate serial number for table rows based on pagination
 * Formula: (pageNumber - 1) * pageSize + rowIndex + 1
 */
export function calculateSerialNumber(rowIndex: number, pageNumber: number, pageSize: number = 20): number {
    return (pageNumber - 1) * pageSize + rowIndex + 1;
}

/**
 * Format date for API requests (YYYY-MM-DD)
 * Used when sending filters to the API
 */
export function formatDateForApi(date?: Date): string {
    if (!date) return "";
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    
    return `${year}-${month}-${day}`;
}

/**
 * Get timezone from browser
 * Used for API requests
 */
export function getTimezone(): string {
    if (typeof window === "undefined") return "UTC";
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Check if requestor is active
 */
export function isRequestorActive(requestor: RequestorItem): boolean {
    return requestor.user?.is_active ?? false;
}

/**
 * Get location display text
 */
export function getLocationDisplay(requestor: RequestorItem): string {
    if (requestor.location_name && requestor.location_name.trim()) {
        return requestor.location_name;
    }
    if (requestor.location?.name && requestor.location.name.trim()) {
        return requestor.location.name;
    }
    return "-";
}

/**
 * Get complete address display
 */
export function getAddressDisplay(requestor: RequestorItem): string {
    if (requestor.complete_address && requestor.complete_address.trim()) {
        return requestor.complete_address;
    }
    return "Address not available";
}

/**
 * Get phone number display
 */
export function getPhoneDisplay(requestor: RequestorItem): string {
    const phoneNumber = requestor.user?.phone_number;
    if (phoneNumber && phoneNumber.trim()) {
        return phoneNumber;
    }
    return "-";
}

/**
 * Check if an email matches search query
 * Case-insensitive partial matching
 */
export function matchesSearchQuery(text: string, query: string): boolean {
    if (!text || !query) return true;
    return text.toLowerCase().includes(query.toLowerCase());
}

/**
 * Validate date range
 * Returns error message if invalid, empty string if valid
 */
export function validateDateRange(fromDate?: Date, toDate?: Date): string {
    if (!fromDate || !toDate) return "";
    
    if (toDate < fromDate) {
        return "To Date cannot be before From Date";
    }
    
    return "";
}
