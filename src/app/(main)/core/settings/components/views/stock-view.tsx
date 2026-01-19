"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Package } from 'lucide-react';

export default function StockView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" />
          <CardTitle>Stock</CardTitle>
        </div>
        <CardDescription>
          Monitor stock levels and inventory status
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Stock management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}