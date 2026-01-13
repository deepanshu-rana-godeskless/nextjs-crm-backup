"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Truck } from 'lucide-react';

export default function FieldResourceView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-primary" />
          <CardTitle>Field Resource</CardTitle>
        </div>
        <CardDescription>
          Manage field-specific resources and equipment
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Field resource management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}