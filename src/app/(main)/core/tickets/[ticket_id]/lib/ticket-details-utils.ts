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


