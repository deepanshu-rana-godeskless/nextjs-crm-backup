"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Package } from 'lucide-react';

export default function InventoryTypeView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" />
          <CardTitle>Inventory Type</CardTitle>
        </div>
        <CardDescription>
          Define inventory categories and types
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Inventory type management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}