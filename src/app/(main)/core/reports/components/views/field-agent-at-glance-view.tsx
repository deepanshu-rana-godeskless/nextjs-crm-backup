"use client";

import { UserSearch } from "lucide-react";

export default function FieldAgentAtGlanceView() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UserSearch className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Field Agent at Glance
          </h2>
          <p className="text-sm text-muted-foreground">
            Analyze the performance of a specific field agent during the selected date range.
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
