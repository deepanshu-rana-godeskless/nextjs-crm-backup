"use client";

import { FileCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function FieldServiceResolutionReportView() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <FileCheck className="size-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              Field Service Resolution Report
            </h2>
            <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-4.5 leading-none">
              New
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Extract the Checklists, SCR forms, and Notes submitted by the Field Agents for the selected tickets.
          </p>
        </div>
      </div>

      {/* Report content will be built here */}
      <div className="flex items-center justify-center min-h-[400px] rounded-lg border border-dashed border-border">
        <p className="text-sm text-muted-foreground">
          Report content coming soon
        </p>
      </div>
    </div>
  );
}
