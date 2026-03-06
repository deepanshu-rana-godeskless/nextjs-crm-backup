"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getAllReportCards } from "./lib/reports-config";

export default function ReportsPage() {
  const router = useRouter();
  const reportCards = getAllReportCards();

  const handleCardClick = (reportId: string) => {
    router.push(`/core/reports/${reportId}`);
  };

  return (
    <div className="flex flex-col gap-6 p-0">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Select a report to view detailed analytics and insights
        </p>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportCards.map((report) => (
          <div
            key={report.id}
            onClick={() => handleCardClick(report.id)}
            className="block group cursor-pointer"
          >
            <Card
              className={cn(
                "h-full min-h-[90px] cursor-pointer rounded-xl border border-border transition-all duration-300 ease-out",
                "hover:border-primary hover:shadow-lg hover:scale-101 py-3"
              )}
            >
              <CardHeader className="flex flex-col gap-3 justify-between h-full p-4 sm:p-5">
                {/* Top Section - Icon & Title */}
                <div className="flex flex-row items-start gap-3 min-w-0">
                  {/* Icon Container */}
                  <div
                    className={cn(
                      "shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ease-out",
                      "bg-muted text-muted-foreground",
                      "group-hover:bg-primary/15 group-hover:text-primary group-hover:shadow-md"
                    )}
                  >
                    <report.icon className="w-5 h-5" />
                  </div>

                  {/* Content */}
                  <div className="flex flex-col text-left space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-sm font-semibold leading-tight line-clamp-1">
                        {report.title}
                      </CardTitle>
                      {report.isNew && (
                        <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-4.5 leading-none shrink-0">
                          New
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {report.description}
                    </CardDescription>
                  </div>
                </div>

                {/* Bottom Section - Hover CTA */}
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary opacity-0 translate-y-1 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-y-0">
                  View Report <ArrowRight className="w-4 h-4" />
                </span>
              </CardHeader>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
