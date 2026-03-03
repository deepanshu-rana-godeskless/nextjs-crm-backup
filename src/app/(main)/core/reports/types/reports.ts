/**
 * Report-related type definitions.
 * As individual report views are built out, type interfaces for
 * API payloads, responses, filters, table rows, etc. should be added here.
 */

export interface ReportFilterState {
  dateFrom?: string;
  dateTo?: string;
  agentId?: number;
  groupId?: number;
}
