"use client";

import Link from "next/link";
import { FileChartColumnIncreasing, Ellipsis } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { REPORT_CARDS, type ReportId } from "../../lib/reports-config";

interface ReportsBreadcrumbProps {
  /** The current report slug. Omit for the main reports hub page. */
  reportId?: string;
}

export function ReportsBreadcrumb({ reportId }: ReportsBreadcrumbProps) {
  const currentReport = reportId
    ? REPORT_CARDS[reportId as ReportId]
    : null;

  const allReports = Object.values(REPORT_CARDS);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {/* ── 1. Reports (always links back to /core/reports) ── */}
        <BreadcrumbItem>
          {reportId ? (
            <BreadcrumbLink asChild>
              <Link
                href="/core/reports"
                className="flex items-center gap-1.5"
              >
                <FileChartColumnIncreasing className="size-3.5" />
                Reports
              </Link>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage className="flex items-center gap-1.5">
              <FileChartColumnIncreasing className="size-3.5" />
              Reports
            </BreadcrumbPage>
          )}
        </BreadcrumbItem>

        {/* ── 2. Current report name + dropdown ── */}
        {currentReport && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 text-sm text-foreground font-normal outline-none hover:text-foreground/80 transition-colors cursor-pointer">
                  <currentReport.icon className="size-3.5" />
                  {currentReport.title}
                  <Ellipsis className="size-3 cursor-pointer" />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start" className="w-80 max-h-80 overflow-y-auto">
                  {allReports.map((report) => (
                    <DropdownMenuItem
                      key={report.id}
                      asChild
                      className={
                        report.id === reportId
                          ? "bg-accent text-accent-foreground"
                          : ""
                      }
                    >
                      <Link
                        href={`/core/reports/${report.id}`}
                        className="flex items-start gap-3 p-2 cursor-pointer"
                      >
                        <div className="shrink-0 mt-0.5 flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                          <report.icon className="size-4" />
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="flex items-center gap-1.5 text-sm font-medium leading-tight truncate">
                            {report.title}
                            {report.isNew && (
                              <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-4 leading-none">
                                New
                              </Badge>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground leading-tight line-clamp-1">
                            {report.description}
                          </span>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
