// Utility functions for ticket details page
// Follows project utility conventions

export function formatTicketStatus(status: string): string {
  switch (status) {
    case 'open': return 'Open';
    case 'closed': return 'Closed';
    default: return status;
  }
}

// Add more helpers as needed
export const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
  {
    featureType: "administrative.country",
    elementType: "geometry.stroke",
    stylers: [{ color: "#4b6878" }],
  },
  {
    featureType: "administrative.land_parcel",
    elementType: "labels.text.fill",
    stylers: [{ color: "#64779e" }],
  },
  {
    featureType: "administrative.province",
    elementType: "geometry.stroke",
    stylers: [{ color: "#4b6878" }],
  },
  {
    featureType: "landscape.man_made",
    elementType: "geometry.stroke",
    stylers: [{ color: "#334e87" }],
  },
  {
    featureType: "landscape.natural",
    elementType: "geometry",
    stylers: [{ color: "#023e58" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#283d6a" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6f9ba5" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1d2c4d" }],
  },
  {
    featureType: "poi.business",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#304a7d" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#98a5be" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1d2c4d" }],
  },
  {
    featureType: "transit",
    elementType: "labels.text.fill",
    stylers: [{ color: "#98a5be" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0e1626" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#4e6d70" }],
  },
];

// Utility to convert array of objects to ComboBox options
export type ComboBoxOption = { value: string; label: string;[key: string]: any };
export function toComboBoxOptions<T>(
  arr: T[] | undefined,
  valueKey: keyof T,
  labelKey: keyof T,
  extraKeys: (keyof T)[] = []
): ComboBoxOption[] {
  if (!arr) return [];
  return arr
    .filter(item => item && item[valueKey] && item[labelKey])
    .map(item => {
      const option: ComboBoxOption = {
        value: String(item[valueKey]),
        label: String(item[labelKey]),
      };
      extraKeys.forEach(k => (option[k as string] = item[k]));
      return option;
    });
}


// Location type options and mapping function
export const LOCATION_TYPE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "base", label: "Home Location" },
  { value: "current", label: "Current Location" },
  { value: "home_and_current", label: "Home and Current Location" },
  { value: "dedicated", label: "Assigned Location" },
];

export function getFrLocationFromSelection(selection: string) {
  switch (selection) {
    case "base":
      return "base";
    case "current":
      return "current";
    case "dedicated":
      return "dedicated";
    case "home_and_current":
      return "dedicated";
    case "all":
      return "base";
    default:
      return "base";
  }
}

// Check if duration between two dates exceeds max allowed hours
export const MAX_DURATION_HOURS = 8
export function isDurationExceeded(start?: Date, end?: Date) {
  if (!start || !end) return false
  const diffMs = end.getTime() - start.getTime()
  return diffMs > MAX_DURATION_HOURS * 60 * 60 * 1000
}

// Travel modes constants and type for google maps directions
export const TRAVEL_MODES = {
  DRIVING: "DRIVING",
  WALKING: "WALKING",
  TWO_WHEELER: "TWO_WHEELER",
  TRANSIT: "TRANSIT",
} as const;

export type TravelModeType = keyof typeof TRAVEL_MODES;

// Helper: format date with timezone offset (ISO8601, e.g. 2025-12-20T23:15:32+0530)
export function formatDateWithOffset(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const tzOffset = -date.getTimezoneOffset();
  const sign = tzOffset >= 0 ? '+' : '-';
  const absOffset = Math.abs(tzOffset);
  const hours = pad(Math.floor(absOffset / 60));
  const mins = pad(absOffset % 60);
  return (
    date.getFullYear() +
    '-' + pad(date.getMonth() + 1) +
    '-' + pad(date.getDate()) +
    'T' + pad(date.getHours()) +
    ':' + pad(date.getMinutes()) +
    ':' + pad(date.getSeconds()) +
    sign + hours + mins
  );
}


// Parse plansConfig from cookies
export const getPlansConfigFromCookie = () => {
  const plansCookie = document.cookie
    .split('; ')
    .find(row => row.startsWith('plansConfig='));
  if (!plansCookie) return null;
  try {
    const decoded = decodeURIComponent(plansCookie.split('=')[1]);
    return JSON.parse(decoded);
  } catch (e) {
    console.error('Failed to parse plansConfig cookie', e);
    return null;
  }
};


// Get initial start date (current time rounded to nearest 15 min)

// Minimum visit duration in minutes
export const MIN_VISIT_DURATION_MINUTES = 60;

export function getInitialStartDate(minuteStep = 15): Date {
  const now = new Date();
  const roundedMinutes = Math.ceil(now.getMinutes() / minuteStep) * minuteStep;
  now.setMinutes(roundedMinutes, 0, 0);
  return now;
}

/**
 * Calculate the minimum preferred time for Best Match AI
 * Returns current time + preferredTimeLimitMinutes, rounded up to the next 15th minute
 */
export function getMinPreferredTime(preferredTimeLimitMinutes: number, minuteStep = 15): Date {
  const now = new Date();
  const futureTime = new Date(now.getTime() + preferredTimeLimitMinutes * 60 * 1000);
  const minutes = futureTime.getMinutes();
  const roundedMinutes = Math.ceil(minutes / minuteStep) * minuteStep;
  futureTime.setMinutes(roundedMinutes, 0, 0);
  return futureTime;
}

/**
 * Format a Date to UTC ISO string format: YYYY-MM-DDTHH:mm:ssZ
 * Converts local time to UTC equivalent
 */
export function formatDateToUTC(date: Date): string {
  return date.toISOString().split('.')[0] + 'Z';
}

/**
 * Format minutes into human-readable time string
 * Examples: 30 -> "30 mins", 60 -> "1 hr", 90 -> "1 hr 30 mins", 120 -> "2 hrs"
 */
export function formatMinutesToHumanReadable(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} mins`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  const hourLabel = hours === 1 ? "hr" : "hrs";
  if (remainingMins === 0) {
    return `${hours} ${hourLabel}`;
  }
  return `${hours} ${hourLabel} ${remainingMins} mins`;
}

// Get timezone from cookies (default to empty string if not found)
export const getTimezoneFromCookie = () => {
  const tzCookie = document.cookie
    .split("; ")
    .find(row => row.startsWith("selectedTz="));

  if (!tzCookie) return "";

  try {
    const decoded = decodeURIComponent(tzCookie.split("=")[1]);
    const parsed = JSON.parse(decoded);
    return parsed.code || "";
  } catch (e) {
    console.error("Failed to parse timezone cookie", e);
    return "";
  }
};

// Format current date as YYYY-MM-DD
export const now = new Date();
export const yyyy = now.getFullYear();
export const mm = String(now.getMonth() + 1).padStart(2, '0');
export const dd = String(now.getDate()).padStart(2, '0');
export const formattedDate = `${yyyy}-${mm}-${dd}`;

// ============ Calendar View Date Utilities ============

/** ViewMode type matching AgentAvailabilityCalendar */
export type CalendarViewMode = "day" | "3days" | "week" | "month";
/*
 * Rules:
 *  - "day"    → { scheduled_date: "YYYY-MM-DD" }  (today's date)
 *  - "3days"  → { from_date, to_date } covering 3 consecutive days starting tomorrow
 *  - "week"   → { from_date, to_date } covering the calendar week of anchorDate
 *  - "month"  → { from_date, to_date } covering the full month of anchorDate
 */
export function getDateFieldsForView(
  viewMode: CalendarViewMode,
  anchorDate: Date = new Date(),
): { scheduled_date?: string; from_date?: string; to_date?: string } {
  if (viewMode === "day") {
    // Use a fresh "today" string so it's never stale
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return { scheduled_date: `${y}-${m}-${day}` };
  }

  if (viewMode === "3days") {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const from = new Date(today);
    from.setDate(from.getDate() + 1); // tomorrow

    const to = new Date(from);
    to.setDate(to.getDate() + 2); // day-after-tomorrow + 1 (3 days total)

    return {
      from_date: formatDateToYMD(from),
      to_date: formatDateToYMD(to),
    };
  }

  if (viewMode === "week") {
    const anchor = new Date(anchorDate);
    // Start of week (Sunday = 0)
    const dayOfWeek = anchor.getDay();
    const weekStart = new Date(anchor);
    weekStart.setDate(anchor.getDate() - dayOfWeek);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    return {
      from_date: formatDateToYMD(weekStart),
      to_date: formatDateToYMD(weekEnd),
    };
  }

  // "month"
  const anchor = new Date(anchorDate);
  const monthStart = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const monthEnd = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);

  return {
    from_date: formatDateToYMD(monthStart),
    to_date: formatDateToYMD(monthEnd),
  };
}

// ============ Recurring Visit Utilities ============

// Weekday constants
export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const WEEKDAY_SHORT = ["S", "M", "T", "W", "T", "F", "S"];

/**
 * Format a date to YYYY-MM-DD string
 */
export function formatDateToYMD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format time to HH:mm string
 */
export function formatTimeToHHMM(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Get default start time (current time + 30 mins, rounded to 15-min)
 */
export function getDefaultRecurringStartTime(): string {
  const now = new Date();
  const futureTime = new Date(now.getTime() + 30 * 60 * 1000);
  const minutes = futureTime.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 15) * 15;
  futureTime.setMinutes(roundedMinutes, 0, 0);
  return formatTimeToHHMM(futureTime);
}

/**
 * Get default end time (current time + 90 mins, rounded to 15-min)
 */
export function getDefaultRecurringEndTime(): string {
  const now = new Date();
  const futureTime = new Date(now.getTime() + 90 * 60 * 1000);
  const minutes = futureTime.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 15) * 15;
  futureTime.setMinutes(roundedMinutes, 0, 0);
  return formatTimeToHHMM(futureTime);
}

/**
 * Generate dates for Daily recurring pattern
 */
export function generateDailyDates(
  startDate: Date,
  endDate: Date,
  repeatEvery: number,
  maxVisits: number
): string[] {
  const dates: string[] = [];
  const current = new Date(startDate);
  current.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  while (current <= end && dates.length < maxVisits) {
    dates.push(formatDateToYMD(current));
    current.setDate(current.getDate() + repeatEvery);
  }

  return dates;
}

/**
 * Generate dates for Weekly recurring pattern
 */
export function generateWeeklyDates(
  startDate: Date,
  endDate: Date,
  repeatEvery: number,
  selectedDays: number[], // 0-6 (Sunday-Saturday)
  maxVisits: number
): string[] {
  const dates: string[] = [];
  if (selectedDays.length === 0) return dates;

  const sortedDays = [...selectedDays].sort((a, b) => a - b);
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  // Find the first week's starting point
  let currentWeekStart = new Date(start);
  // Move to the beginning of the week (Sunday)
  currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay());

  while (dates.length < maxVisits) {
    for (const dayIndex of sortedDays) {
      if (dates.length >= maxVisits) break;

      const dateToCheck = new Date(currentWeekStart);
      dateToCheck.setDate(currentWeekStart.getDate() + dayIndex);

      if (dateToCheck >= start && dateToCheck <= end) {
        dates.push(formatDateToYMD(dateToCheck));
      }
    }

    // Move to the next week based on repeat frequency
    currentWeekStart.setDate(currentWeekStart.getDate() + 7 * repeatEvery);

    // Break if we've gone past the end date
    if (currentWeekStart > end) break;
  }

  return dates.sort();
}

/**
 * Generate dates for Monthly recurring pattern
 */
export function generateMonthlyDates(
  startDate: Date,
  endDate: Date,
  repeatEvery: number,
  selectedDates: number[], // 1-31
  maxVisits: number
): string[] {
  const dates: string[] = [];
  if (selectedDates.length === 0) return dates;

  const sortedDates = [...selectedDates].sort((a, b) => a - b);
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  let currentYear = start.getFullYear();
  let currentMonth = start.getMonth();

  while (dates.length < maxVisits) {
    for (const dayOfMonth of sortedDates) {
      if (dates.length >= maxVisits) break;

      // Check if this date exists in the current month
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
      if (dayOfMonth > daysInMonth) continue;

      const dateToCheck = new Date(currentYear, currentMonth, dayOfMonth);

      if (dateToCheck >= start && dateToCheck <= end) {
        dates.push(formatDateToYMD(dateToCheck));
      }
    }

    // Move to the next month based on repeat frequency
    currentMonth += repeatEvery;
    if (currentMonth >= 12) {
      currentYear += Math.floor(currentMonth / 12);
      currentMonth = currentMonth % 12;
    }

    // Break if we've gone past the end date
    const nextMonthStart = new Date(currentYear, currentMonth, 1);
    if (nextMonthStart > end) break;
  }

  return dates.sort();
}

/**
 * Validate recurring visit configuration
 */
export function validateRecurringVisit(
  startDate: Date | undefined,
  endDate: Date | undefined,
  startTime: string,
  endTime: string,
  patternType: string,
  selectedWeekdays: number[],
  selectedMonthDates: number[],
  generatedDates: string[]
): { valid: boolean; error: string | null } {
  // Check required fields
  if (!startDate) {
    return { valid: false, error: "Start date is required" };
  }
  if (!endDate) {
    return { valid: false, error: "End date is required" };
  }
  if (!startTime) {
    return { valid: false, error: "Start time is required" };
  }
  if (!endTime) {
    return { valid: false, error: "End time is required" };
  }

  // Validate start time is at least 30 mins from now (if today)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startDateOnly = new Date(startDate);
  startDateOnly.setHours(0, 0, 0, 0);

  if (startDateOnly.getTime() === today.getTime()) {
    const [startHours, startMins] = startTime.split(':').map(Number);
    const selectedDateTime = new Date();
    selectedDateTime.setHours(startHours, startMins, 0, 0);
    const minAllowedTime = new Date(Date.now() + 30 * 60 * 1000);

    if (selectedDateTime < minAllowedTime) {
      return { valid: false, error: "Start time must be at least 30 minutes from now" };
    }
  }

  // Validate end time is at least 60 mins after start time
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  if (endMinutes - startMinutes < 60) {
    return { valid: false, error: "End time must be at least 60 minutes after start time" };
  }

  // Pattern-specific validation
  if (patternType === "Weekly" && selectedWeekdays.length === 0) {
    return { valid: false, error: "Please select at least one weekday" };
  }
  if (patternType === "Monthly" && selectedMonthDates.length === 0) {
    return { valid: false, error: "Please select at least one date" };
  }

  // Validate generated dates
  if (generatedDates.length === 0) {
    return { valid: false, error: "No valid dates could be generated. Please adjust your selection." };
  }

  return { valid: true, error: null };
}

/**
 * Calculate auto end date based on pattern and max visits
 */
export function calculateAutoEndDate(
  startDate: Date,
  patternType: string,
  repeatFrequency: number,
  maxVisits: number
): Date {
  const endDate = new Date(startDate);

  switch (patternType) {
    case "Daily":
      endDate.setDate(endDate.getDate() + (maxVisits - 1) * repeatFrequency);
      break;
    case "Weekly":
      endDate.setDate(endDate.getDate() + (maxVisits - 1) * 7 * repeatFrequency);
      break;
    case "Monthly":
      endDate.setMonth(endDate.getMonth() + (maxVisits - 1) * repeatFrequency);
      break;
  }

  return endDate;
}

/**
 * Helper function to parse duration string from Routes API
 * Converts "1920s" to { value: 1920, text: "32 mins" }
 */
export function parseRouteDuration(duration: string): { value: number; text: string } {
  // Duration format is "Xs" where X is seconds
  const seconds = parseInt(duration.replace('s', ''), 10);
  
  if (isNaN(seconds)) {
    return { value: 0, text: 'N/A' };
  }

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  let text: string;
  if (hours > 0) {
    text = minutes > 0 ? `${hours} hr ${minutes} mins` : `${hours} hr`;
  } else if (minutes > 0) {
    text = `${minutes} mins`;
  } else {
    text = `${seconds} secs`;
  }

  return { value: seconds, text };
}

/**
 * Helper function to decode polyline from Routes API
 * Uses the Google polyline algorithm
 */
export function decodePolyline(encoded: string): Array<{ lat: number; lng: number }> {
  const points: Array<{ lat: number; lng: number }> = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;

    // Decode latitude
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const deltaLat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += deltaLat;

    shift = 0;
    result = 0;

    // Decode longitude
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const deltaLng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += deltaLng;

    points.push({
      lat: lat / 1e5,
      lng: lng / 1e5,
    });
  }

  return points;
}

export const getAssetType = (file: File) => {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  const imageExts = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".svg"];
  if (type.startsWith("image/") || imageExts.some(ext => name.endsWith(ext))) {
    return 1;
  }

  const videoExts = [".mp4", ".mov", ".avi", ".mkv", ".webm", ".m4v", ".3gp"];
  if (type.startsWith("video/") || videoExts.some(ext => name.endsWith(ext))) {
    return 3;
  }

  return 4; // pdf, doc, etc
};

/**
 * Retrieves the currency symbol from cookies. Defaults to "Amount" if not set or unavailable.
 */
export function getCurrencyFromCookie(defaultCurrency = "Amount"): string {
  if (typeof document === "undefined") return defaultCurrency;
  const match = document.cookie.match(/(?:^|; )currency=([^;]*)/);
  if (!match) return defaultCurrency;
  // Remove any leading/trailing quotes from the cookie value
  return decodeURIComponent(match[1]).replace(/^['"]|['"]$/g, "");
}

