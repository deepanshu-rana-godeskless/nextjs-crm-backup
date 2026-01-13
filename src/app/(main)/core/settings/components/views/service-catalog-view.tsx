"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';

export default function ServiceCatalogView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary" />
          <CardTitle>Service Catalog</CardTitle>
        </div>
        <CardDescription>
          Manage service offerings and catalog items
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Service catalog management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}