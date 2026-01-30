"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Archive } from 'lucide-react';

export default function InventoryView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Archive className="w-5 h-5 text-primary" />
          <CardTitle>Inventory</CardTitle>
        </div>
        <CardDescription>
          Manage inventory items and stock levels
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Inventory management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}