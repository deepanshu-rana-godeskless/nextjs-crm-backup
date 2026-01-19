"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

export default function WarehouseMappingView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          <CardTitle>Warehouse Mapping</CardTitle>
        </div>
        <CardDescription>
          Configure warehouse locations and mapping
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Warehouse mapping will be implemented here.</p>
      </CardContent>
    </Card>
  );
}