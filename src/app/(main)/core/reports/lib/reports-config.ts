import {
  TrendingUp,
  Clock,
  Users,
  UserSearch,
  Group,
  FileCheck,
  type LucideIcon,
} from "lucide-react";

export interface ReportItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  isNew?: boolean;
}

export const REPORT_CARDS: Record<string, ReportItem> = {
  "field-agents-visit-summary": {
    id: "field-agents-visit-summary",
    title: "Field Agents Visit Summary",
    description:
      "Compare the performance of field agents based on visit response and resolution.",
    icon: TrendingUp,
  },
  "visit-ageing-report": {
    id: "visit-ageing-report",
    title: "Visit Ageing Report",
    description:
      "Overview of the visits based on visit response and resolution.",
    icon: Clock,
  },
  "group-visit-summary": {
    id: "group-visit-summary",
    title: "Group Visit Summary",
    description:
      "Compare the performance of groups based on visit response and resolution.",
    icon: Users,
  },
  "field-agent-at-glance": {
    id: "field-agent-at-glance",
    title: "Field Agent at Glance",
    description:
      "Analyze the performance of a specific field agent during the selected date range.",
    icon: UserSearch,
  },
  "group-at-glance": {
    id: "group-at-glance",
    title: "Group at Glance",
    description:
      "Analyze the performance of a specific group during the selected date range.",
    icon: Group,
  },
  "field-service-resolution-report": {
    id: "field-service-resolution-report",
    title: "Field Service Resolution Report",
    description:
      "Extract the Checklists, SCR forms, and Notes submitted by the Field Agents for the selected tickets.",
    icon: FileCheck,
    isNew: true,
  },
} as const;

export type ReportId = keyof typeof REPORT_CARDS;

/**
 * Get all report cards as an array (maintains insertion order)
 */
export function getAllReportCards(): ReportItem[] {
  return Object.values(REPORT_CARDS);
}

/**
 * Get a specific report card by ID
 */
export function getReportCard(reportId: string): ReportItem | undefined {
  return REPORT_CARDS[reportId as ReportId];
}
