"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AssetsInventoryMap() {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-2 pt-3 px-4">
        <CardTitle className="text-sm font-semibold">Inventory Map View</CardTitle>
        <CardDescription className="text-xs">Geographic distribution of assets</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 px-4 pb-3 flex items-center justify-center text-muted-foreground">
        {/* Map content TBA */}
      </CardContent>
    </Card>
  );
}
