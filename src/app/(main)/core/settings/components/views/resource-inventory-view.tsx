"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

export default function ResourceInventoryView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          <CardTitle>Resource Inventory</CardTitle>
        </div>
        <CardDescription>
          Track resource inventory and availability
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Resource inventory tracking will be implemented here.</p>
      </CardContent>
    </Card>
  );
}