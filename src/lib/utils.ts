import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { VisitStatus } from "../app/(main)/core/visits/components/helper/visit-helpers";
import { VISIT_STATUS_CONFIG } from "../app/(main)/core/visits/lib/visit-status-config";
import CryptoJS from "crypto-js";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getInitials = (str: string): string => {
  if (typeof str !== "string" || !str.trim()) return "?";

  return (
    str
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "?"
  );
};

export function formatCurrency(
  amount: number,
  opts?: {
    currency?: string;
    locale?: string;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    noDecimals?: boolean;
  },
) {
  const { currency = "USD", locale = "en-US", minimumFractionDigits, maximumFractionDigits, noDecimals } = opts ?? {};

  const formatOptions: Intl.NumberFormatOptions = {
    style: "currency",
    currency,
    minimumFractionDigits: noDecimals ? 0 : minimumFractionDigits,
    maximumFractionDigits: noDecimals ? 0 : maximumFractionDigits,
  };

  return new Intl.NumberFormat(locale, formatOptions).format(amount);
}

/**
 * Converts an ISO date string to IST and returns a formatted string.
 * @param dateString ISO date string
 * @param options Intl.DateTimeFormatOptions (optional)
 * @returns string formatted in IST
 */
export function formatToIST(dateString: string, options?: Intl.DateTimeFormatOptions): string {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      ...options,
    });
  } catch {
    return dateString;
  }
}

export function formatToISTDateOnly(dateString: string): string {
  if (!dateString) return "-";

  return new Date(dateString).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatToISTDateShort(dateString: string): string {
  if (!dateString) return "-";

  return new Date(dateString).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Retrieves the Bearer token from localStorage, always prefixed with 'Bearer '.
 * @returns Bearer token or empty string
 */
export function getBearerToken(): string {
  if (typeof window === "undefined") return "";
  let token = localStorage.getItem("token") || "";
  if (token && !token.startsWith("Bearer ")) {
    token = `${token}`;
  }
  return token;
}

/**
 * Formats an ISO date string to IST time only (e.g., '02:30 PM').
 * @param dateString ISO date string
 * @param options Intl.DateTimeFormatOptions (optional)
 * @returns string formatted time in IST
 */
export function formatToISTTimeOnly(dateString: string, options?: Intl.DateTimeFormatOptions): string {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      ...options,
    });
  } catch {
    return dateString;
  }
}

// Formats a date string to relative time (e.g., "5 minutes ago")
export function formatToRelativeTime(dateString: string): string {
  if (!dateString) return "-";

  try {
    const now = new Date();
    const past = new Date(dateString);

    const diffMs = now.getTime() - past.getTime();

    if (diffMs < 0) return "Just now";

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (seconds < 60) return "Just now";
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
    if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
    if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;

    return `${years} year${years === 1 ? "" : "s"} ago`;
  } catch {
    return dateString;
  }
}

export function getVisitStatusConfig(status?: string) {
  if (!status || !(status in VISIT_STATUS_CONFIG)) {
    return {
      label: status ?? "Unknown",
      className: "bg-gray-400 text-white",
    };
  }

  return VISIT_STATUS_CONFIG[status as VisitStatus];
}

export const getUserTimezone = (): string => {
  if (typeof Intl === "undefined") {
    return "UTC";
  }

  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

const encryptionKey = "Your16CharacterK";

export const encrypt = (text: string) => {
  const key = CryptoJS.enc.Utf8.parse(encryptionKey);
  const iv = CryptoJS.enc.Utf8.parse(encryptionKey.substring(0, 16));

  const encrypted = CryptoJS.AES.encrypt(text, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  return encrypted.toString();
};