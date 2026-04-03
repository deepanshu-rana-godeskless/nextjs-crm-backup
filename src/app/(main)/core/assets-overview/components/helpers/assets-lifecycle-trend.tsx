"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AssetsLifecycleTrend() {
  return (
    <Card className="flex flex-col h-full min-h-[230px]">
      <CardHeader className="pb-1 pt-2 px-4">
        <CardTitle className="text-xs font-semibold">Asset Lifecycle Trend</CardTitle>
        <CardDescription className="text-[10px]">Visual representation of asset lifecycle</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 px-4 py-1 flex items-center justify-center text-muted-foreground text-sm">
        {/* Chart content TBA */}
      </CardContent>
    </Card>
  );
}
