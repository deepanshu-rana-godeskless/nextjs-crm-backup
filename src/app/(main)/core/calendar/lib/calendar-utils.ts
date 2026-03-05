/**
 * Calendar Utilities
 * Helper functions for calendar operations
 */

import {
  format,
  subDays,
  addDays,
  isSameDay,
  differenceInCalendarDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  getDay,
} from 'date-fns';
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

/**
 * Infer the best CalendarViewMode from a date range.
 * Smart matching: detects day, 3-day, week, month — otherwise "custom".
 */
export const inferViewModeFromRange = (from: Date, to: Date): CalendarViewMode => {
  const diff = differenceInCalendarDays(to, from);

  // Same day → day
  if (diff === 0 || isSameDay(from, to)) return 'day';

  // Exactly 2-day span (3 calendar days inclusive) starting from today → 3days
  if (diff === 2) {
    const today = new Date();
    if (isSameDay(from, today)) return '3days';
  }

  // Week detection: from is start of week (Sun or Mon) and to is end of that week
  // Support both Sunday-start and Monday-start weeks
  const sunWeekStart = startOfWeek(from, { weekStartsOn: 0 });
  const sunWeekEnd = endOfWeek(from, { weekStartsOn: 0 });
  const monWeekStart = startOfWeek(from, { weekStartsOn: 1 });
  const monWeekEnd = endOfWeek(from, { weekStartsOn: 1 });

  if (
    (isSameDay(from, sunWeekStart) && isSameDay(to, sunWeekEnd)) ||
    (isSameDay(from, monWeekStart) && isSameDay(to, monWeekEnd))
  ) {
    return 'week';
  }
  // Also detect diff === 6 where from is Sun or Mon
  if (diff === 6 && (getDay(from) === 0 || getDay(from) === 1)) return 'week';

  // Month detection: from is 1st of month, to is last day of same month
  if (
    isSameDay(from, startOfMonth(from)) &&
    isSameDay(to, endOfMonth(from))
  ) {
    return 'month';
  }

  return 'custom';
};

/**
 * Get the date range that corresponds to a given view mode anchored on a date.
 * Returns null for 'custom' (caller keeps existing range).
 */
export const getDateRangeFromViewMode = (
  mode: CalendarViewMode,
  anchorDate: Date
): { from: Date; to: Date } | null => {
  switch (mode) {
    case 'day':
      return { from: anchorDate, to: anchorDate };
    case '3days':
      return { from: anchorDate, to: addDays(anchorDate, 2) };
    case 'week':
      return {
        from: startOfWeek(anchorDate, { weekStartsOn: 0 }),
        to: endOfWeek(anchorDate, { weekStartsOn: 0 }),
      };
    case 'month':
      return {
        from: startOfMonth(anchorDate),
        to: endOfMonth(anchorDate),
      };
    case 'custom':
      return null;
    default:
      return null;
  }
};
