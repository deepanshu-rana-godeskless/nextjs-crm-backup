/**
 * Chart Utilities
 * Helper functions for dashboard chart data transformation and date calculations
 */

import type { TicketVisitCountData, ChartDataPoint, DateRangeType, DateRange } from '../types/dashboard';

/**
 * Calculate date range based on the selected range type
 * @param rangeType - '7d', '30d', or '90d'
 * @returns Object with fromDate and toDate in YYYY-MM-DD format
 */
export function calculateDateRange(rangeType: DateRangeType): DateRange {
  const today = new Date();
  // Reset time to avoid timezone issues
  today.setHours(0, 0, 0, 0);

  const toDate = new Date(today);
  const fromDate = new Date(today);

  // Calculate days to subtract based on range type
  const daysToSubtract = rangeType === '90d' ? 90 : rangeType === '30d' ? 30 : 7;
  fromDate.setDate(fromDate.getDate() - daysToSubtract);

  // Format as YYYY-MM-DD
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return {
    fromDate: formatDate(fromDate),
    toDate: formatDate(toDate),
  };
}

/**
 * Get timezone from browser cookies
 * Extracts timezone_code from cookies, falls back to Asia/Kolkata
 * @returns Timezone string (e.g., "Asia/Kolkata")
 */
export function getTimezoneFromCookie(): string {
  if (typeof document === 'undefined') return 'Asia/Kolkata';

  const tzCookie = document.cookie
    .split('; ')
    .find(row => row.startsWith('timezone_code='));

  if (!tzCookie) return 'Asia/Kolkata';

  try {
    const decoded = decodeURIComponent(tzCookie.split('=')[1]);
    return decoded || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

/**
 * Parse date string from API response
 * API returns dates like "01 Oct", we need to infer the full year
 * @param dateStr - Date string from API (e.g., "01 Oct")
 * @returns Full ISO date string (e.g., "2025-10-01")
 */
function parseApiDate(dateStr: string): string {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Parse the date string (e.g., "01 Oct" or "01 Jan")
  const [dayStr, monthStr] = dateStr.trim().split(/\s+/);
  const day = parseInt(dayStr, 10);

  // Month names mapping
  const monthMap: Record<string, number> = {
    'jan': 0, 'january': 0,
    'feb': 1, 'february': 1,
    'mar': 2, 'march': 2,
    'apr': 3, 'april': 3,
    'may': 4,
    'jun': 5, 'june': 5,
    'jul': 6, 'july': 6,
    'aug': 7, 'august': 7,
    'sep': 8, 'september': 8,
    'oct': 9, 'october': 9,
    'nov': 10, 'november': 10,
    'dec': 11, 'december': 11,
  };

  const month = monthMap[monthStr.toLowerCase()];

  // Infer year: if month > current month, it's from last year
  let year = currentYear;
  if (month > currentMonth) {
    year = currentYear - 1;
  }

  // Format as ISO date string
  const date = new Date(year, month, day);
  const isoString = date.toISOString().split('T')[0];

  return isoString;
}

/**
 * Transform API response data to chart-ready data points
 * @param data - Array of raw data from API
 * @returns Transformed array ready for chart rendering
 */
export function transformApiDataToChartData(data: TicketVisitCountData[]): ChartDataPoint[] {
  return data
    .map((item) => ({
      date: parseApiDate(item.date),
      displayDate: item.date,
      tickets: item.ticket_count,
      visits: item.visit_count,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

/**
 * Fill missing dates in the data range with zero values
 * API only returns days with data, so we fill gaps for continuous chart
 * @param data - Transformed chart data
 * @param fromDate - Start date (ISO format YYYY-MM-DD)
 * @param toDate - End date (ISO format YYYY-MM-DD)
 * @returns Complete data range with zero-filled missing dates
 */
export function fillMissingDates(
  data: ChartDataPoint[],
  fromDate: string,
  toDate: string
): ChartDataPoint[] {
  const start = new Date(fromDate);
  const end = new Date(toDate);

  // Create a set of existing dates for quick lookup
  const existingDates = new Set(data.map(d => d.date));

  // Generate all dates in range
  const allDates: ChartDataPoint[] = [];
  const current = new Date(start);

  while (current <= end) {
    const isoDate = current.toISOString().split('T')[0];

    const existing = data.find(d => d.date === isoDate);
    if (existing) {
      allDates.push(existing);
    } else {
      // Create entry with zero values
      const dateStr = current.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
      });
      const day = String(current.getDate()).padStart(2, '0');

      allDates.push({
        date: isoDate,
        displayDate: dateStr.replace(/^(.{6})/, (match) => match.trim()),
        tickets: 0,
        visits: 0,
      });
    }

    current.setDate(current.getDate() + 1);
  }

  return allDates;
}
