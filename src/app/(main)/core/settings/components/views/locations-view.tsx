"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

export default function LocationsView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          <CardTitle>Locations</CardTitle>
        </div>
        <CardDescription>
          Manage service locations and addresses
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Locations management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}