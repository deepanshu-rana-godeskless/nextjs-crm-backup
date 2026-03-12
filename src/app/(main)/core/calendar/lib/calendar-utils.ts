/**
 * Calendar Utilities
 * Helper functions for calendar operations
 */

import { format, subDays, addDays, differenceInCalendarDays } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import type { CalendarViewMode } from '../types/calendar';

/**
 * Format date to API format (YYYY-MM-DD)
 */
export const formatDateForApi = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};

/**
 * Format date for display (e.g., "Mar 05, 2026")
 */
export const formatDateForDisplay = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'MMM dd, yyyy');
};

/**
 * Format time for display (e.g., "02:30 PM")
 */
export const formatTimeForDisplay = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'hh:mm a');
};

/**
 * Format date for toast notifications (e.g., "5th March 2026")
 */
export const formatDateForToast = (date: Date): string => {
  return format(date, 'do MMMM yyyy');
};

/**
 * Get timezone code from selectedTz cookie
 */
export const getTimezoneFromCookie = (): string => {
  if (typeof document === 'undefined') return '';
  const tzCookie = document.cookie
    .split('; ')
    .find((row) => row.startsWith('selectedTz='));
  if (!tzCookie) return '';
  try {
    const decoded = decodeURIComponent(tzCookie.split('=')[1]);
    const parsed = JSON.parse(decoded);
    return parsed.code || '';
  } catch {
    return '';
  }
};

/**
 * Get default date range for calendar (last 7 days to next 7 days)
 */
export const getDefaultDateRange = () => {
  const today = new Date();
  return {
    from: subDays(today, 7),
    to: addDays(today, 7),
  };
};

/**
 * Get priority color classes for UI elements
 */
export const getPriorityColor = (
  priority: string
): { bg: string; text: string; border: string; dot: string } => {
  const p = priority?.toLowerCase() || '';
  if (p.includes('critical'))
    return {
      bg: 'bg-red-50 dark:bg-red-950/30',
      text: 'text-red-700 dark:text-red-400',
      border: 'border-red-200 dark:border-red-800',
      dot: 'bg-red-500',
    };
  if (p.includes('high'))
    return {
      bg: 'bg-orange-50 dark:bg-orange-950/30',
      text: 'text-orange-700 dark:text-orange-400',
      border: 'border-orange-200 dark:border-orange-800',
      dot: 'bg-orange-500',
    };
  if (p.includes('medium'))
    return {
      bg: 'bg-blue-50 dark:bg-blue-950/30',
      text: 'text-blue-700 dark:text-blue-400',
      border: 'border-blue-200 dark:border-blue-800',
      dot: 'bg-blue-500',
    };
  return {
    bg: 'bg-slate-50 dark:bg-slate-900/30',
    text: 'text-slate-600 dark:text-slate-400',
    border: 'border-slate-200 dark:border-slate-700',
    dot: 'bg-slate-400',
  };
};

/**
 * Get hex event color by priority for FullCalendar
 */
export const getEventColorByPriority = (priority: string): string => {
  const p = priority?.toLowerCase() || '';
  if (p.includes('critical')) return '#ef4444';
  if (p.includes('high')) return '#f97316';
  if (p.includes('medium')) return '#3b82f6';
  return '#94a3b8';
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Format time to 12-hour format with AM/PM
 * Used in calendar event tooltips and display
 */
export const formatTime = (dateStr: string): string => {
  try {
    const d = new Date(dateStr);
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  } catch {
    return '';
  }
};

/**
 * Get priority dot class for compact event display
 */
export const getPriorityDot = (priority: string): string => {
  const p = priority?.toLowerCase() || '';
  if (p.includes('critical')) return 'bg-red-500';
  if (p.includes('high')) return 'bg-orange-500';
  if (p.includes('medium')) return 'bg-blue-500';
  return 'bg-slate-400';
};

/**
 * Get hex event color by priority for FullCalendar events
 */
export const getEventColor = (priority: string): string => {
  const p = priority?.toLowerCase() || '';
  if (p.includes('critical')) return '#ef4444';
  if (p.includes('high')) return '#f97316';
  if (p.includes('medium')) return '#3b82f6';
  return '#64748b';
};

/**
 * Generate agent colors from seed for resource identifiers
 */
export const generateAgentColor = (seed: number): string => {
  const colors = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
    '#06b6d4',
    '#84cc16',
    '#f97316',
    '#6366f1',
  ];
  return colors[seed % colors.length];
};

/**
 * Get priority style object with Tailwind classes for detailed display
 */
export const getPriorityStyle = (priority: string) => {
  const p = priority?.toLowerCase() || '';
  if (p.includes('critical'))
    return {
      bg: 'bg-red-50 dark:bg-red-950/40',
      text: 'text-red-700 dark:text-red-400',
      dot: 'bg-red-500',
      border: 'border-red-200 dark:border-red-800',
    };
  if (p.includes('high'))
    return {
      bg: 'bg-orange-50 dark:bg-orange-950/40',
      text: 'text-orange-700 dark:text-orange-400',
      dot: 'bg-orange-500',
      border: 'border-orange-200 dark:border-orange-800',
    };
  if (p.includes('medium'))
    return {
      bg: 'bg-blue-50 dark:bg-blue-950/40',
      text: 'text-blue-700 dark:text-blue-400',
      dot: 'bg-blue-500',
      border: 'border-blue-200 dark:border-blue-800',
    };
  return {
    bg: 'bg-slate-50 dark:bg-slate-900/40',
    text: 'text-slate-600 dark:text-slate-400',
    dot: 'bg-slate-400',
    border: 'border-slate-200 dark:border-slate-700',
  };
};

/**
 * Format date for display using date-fns
 */
export const formatDisplayDate = (dateStr: string): string => {
  try {
    return format(new Date(dateStr), 'MMM dd, yyyy');
  } catch {
    return dateStr;
  }
};

/**
 * Format time for display using date-fns
 */
export const formatDisplayTime = (dateStr: string): string => {
  try {
    return format(new Date(dateStr), 'hh:mm a');
  } catch {
    return '';
  }
};

// ============ Calendar View Helpers ============

/**
 * Compute which view tabs are allowed based on the date range span
 */
export function getAvailableViews(dateRange: DateRange): CalendarViewMode[] {
  if (!dateRange.from || !dateRange.to) return ["day"];
  const days = differenceInCalendarDays(dateRange.to, dateRange.from) + 1;
  const views: CalendarViewMode[] = ["day"];
  if (days >= 3) views.push("3days");
  if (days >= 7) views.push("week");
  if (days >= 28) views.push("month");
  return views;
}

/**
 * Map CalendarViewMode → FullCalendar view name
 */
export function getViewName(mode: CalendarViewMode): string {
  switch (mode) {
    case "day": return "resourceTimelineDay";
    case "3days": return "resourceTimeline3Days";
    case "week": return "resourceTimelineWeek";
    case "month": return "resourceTimelineMonth";
    default: return "resourceTimelineDay";
  }
}

// ============ Timezone Helpers ============

/**
 * Get the timezone offset in milliseconds between a named timezone and UTC.
 * FullCalendar stores externally-dropped event times as wall-clock values
 * treated as UTC (dropping at "8 PM" yields info.event.start = T20:00:00Z).
 * Use convertWallClockToUtcIso to get the real UTC time.
 */
export const getTimezoneOffsetMs = (timezone: string, date: Date): number => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const p = new Map(parts.map((item) => [item.type, item.value]));
  const utcDate = new Date(Date.UTC(
    parseInt(p.get('year')!),
    parseInt(p.get('month')!) - 1,
    parseInt(p.get('day')!),
    parseInt(p.get('hour')!),
    parseInt(p.get('minute')!),
    parseInt(p.get('second')!),
  ));
  return date.getTime() - utcDate.getTime();
};

/**
 * Convert a FullCalendar wall-clock Date (stored as fake UTC) to a real UTC ISO string.
 * e.g. wall-clock 20:00Z in Asia/Kolkata (UTC+5:30) → "2026-03-05T14:30:00Z"
 * Returns format "YYYY-MM-DDTHH:MM:SSZ" (no milliseconds).
 */
export const convertWallClockToUtcIso = (wallClockDate: Date, timezone: string): string => {
  const offsetMs = getTimezoneOffsetMs(timezone, wallClockDate);
  const realUtc = new Date(wallClockDate.getTime() + offsetMs);
  return realUtc.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

/**
 * Format a FullCalendar wall-clock Date for display without applying timezone conversion.
 * Wall-clock Dates have their actual values in UTC components (getUTCHours, etc.)
 * Manually formats to avoid date-fns applying the system timezone.
 * e.g. wall-clock 21:00Z (9 PM selected on Kolkata calendar) → "Mar 05, 2026 · 09:00 PM"
 */
export const formatWallClockTimeForDisplay = (wallClockDate: Date): string => {
  try {
    // Extract UTC components, which are the actual wall-clock values
    const year = wallClockDate.getUTCFullYear();
    const month = wallClockDate.getUTCMonth();
    const day = wallClockDate.getUTCDate();
    const hours = wallClockDate.getUTCHours();
    const minutes = wallClockDate.getUTCMinutes();

    // Format month name
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthStr = monthNames[month];

    // Format time (12-hour with AM/PM) without any timezone conversion
    const isPM = hours >= 12;
    const displayHours = hours % 12 || 12; // Convert 0→12, keep others
    const displayMinutes = String(minutes).padStart(2, '0');
    const ampm = isPM ? 'PM' : 'AM';

    return `${monthStr} ${String(day).padStart(2, '0')}, ${year} · ${String(displayHours).padStart(2, '0')}:${displayMinutes} ${ampm}`;
  } catch {
    return String(wallClockDate);
  }
};
