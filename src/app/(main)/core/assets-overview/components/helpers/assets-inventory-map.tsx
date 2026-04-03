"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AssetsInventoryMap() {
  return (
    <Card className="flex flex-col h-full min-h-[230px]">
      <CardHeader className="pb-1 pt-2 px-4">
        <CardTitle className="text-xs font-semibold">Inventory Map View</CardTitle>
        <CardDescription className="text-[10px]">Geographic distribution of assets</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 px-4 py-1 flex items-center justify-center text-muted-foreground text-sm">
        {/* Map content TBA */}
      </CardContent>
    </Card>
  );
}
