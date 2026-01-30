"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Package } from 'lucide-react';

export default function ProductCatalogView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" />
          <CardTitle>Product Catalog</CardTitle>
        </div>
        <CardDescription>
          Manage product catalog and offerings
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Product catalog management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}