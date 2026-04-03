"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AssetsLifecycleTrend() {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-2 pt-3 px-4">
        <CardTitle className="text-sm font-semibold">Asset Lifecycle Trend</CardTitle>
        <CardDescription className="text-xs">Visual representation of asset lifecycle</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 px-4 pb-3 flex items-center justify-center text-muted-foreground">
        {/* Chart content TBA */}
      </CardContent>
    </Card>
  );
}
