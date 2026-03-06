"use client";

import { notFound } from "next/navigation";
import { useParams } from "next/navigation";

// Import view components
import FieldAgentsVisitSummaryView from "../components/views/field-agents-visit-summary-view";
import VisitAgeingReportView from "../components/views/visit-ageing-report-view";
import GroupVisitSummaryView from "../components/views/group-visit-summary-view";
import FieldAgentAtGlanceView from "../components/views/field-agent-at-glance-view";
import GroupAtGlanceView from "../components/views/group-at-glance-view";
import FieldServiceResolutionReportView from "../components/views/field-service-resolution-report-view";
import { REPORT_CARDS, type ReportId } from "../lib/reports-config";
import { ReportsBreadcrumb } from "../components/helpers/reports-breadcrumb";

export default function ReportPage() {
  const params = useParams();
  const report = params.report as string;

  // Validate report exists
  if (!report || !REPORT_CARDS[report as ReportId]) {
    notFound();
  }

  // Render appropriate component based on report
  const renderReportView = () => {
    switch (report) {
      case "field-agents-visit-summary":
        return <FieldAgentsVisitSummaryView />;
      case "visit-ageing-report":
        return <VisitAgeingReportView />;
      case "group-visit-summary":
        return <GroupVisitSummaryView />;
      case "field-agent-at-glance":
        return <FieldAgentAtGlanceView />;
      case "group-at-glance":
        return <GroupAtGlanceView />;
      case "field-service-resolution-report":
        return <FieldServiceResolutionReportView />;
      default:
        notFound();
    }
  };

  return (
    <div className="flex flex-col gap-6 p-2">
      <ReportsBreadcrumb reportId={report} />
      {/* Report Content */}
      <div className="flex-1">
        {renderReportView()}
      </div>
    </div>
  );
}
