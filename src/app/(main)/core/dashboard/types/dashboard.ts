/**
 * Dashboard Types
 * Type definitions for dashboard data structures and API responses
 */

// Response from Tickets/Visits Count API
export interface TicketVisitCountResponse {
  status: boolean;
  data: TicketVisitCountData[];
  error: Record<string, any>;
}

// Individual day data from API
export interface TicketVisitCountData {
  date: string;  // e.g., "01 Oct"
  ticket_count: number;
  visit_count: number;
}

// Transformed data for chart rendering
export interface ChartDataPoint {
  date: string;  // Full ISO date string for parsing (e.g., "2025-10-01")
  displayDate: string;  // Formatted date for display (e.g., "01 Oct")
  tickets: number;
  visits: number;
}

// Request payload for Tickets/Visits Count API
export interface GetTicketVisitCountRequest {
  from_date: string;  // "YYYY-MM-DD" format
  to_date: string;    // "YYYY-MM-DD" format
  time_zone: string;  // e.g., "Asia/Kolkata"
}

// Date range type
export type DateRangeType = '7d' | '30d' | '90d';

// Date range result
export interface DateRange {
  fromDate: string;  // "YYYY-MM-DD"
  toDate: string;    // "YYYY-MM-DD"
}
