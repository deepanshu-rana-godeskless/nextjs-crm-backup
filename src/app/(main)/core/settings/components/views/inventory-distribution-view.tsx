"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Truck } from 'lucide-react';

export default function InventoryDistributionView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-primary" />
          <CardTitle>Inventory Distribution</CardTitle>
        </div>
        <CardDescription>
          Configure inventory distribution workflows
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Inventory distribution management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}