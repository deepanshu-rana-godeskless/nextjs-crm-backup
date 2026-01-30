"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Target } from 'lucide-react';

export default function ResourceTypesView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          <CardTitle>Resource Types</CardTitle>
        </div>
        <CardDescription>
          Define different types of resources
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Resource types management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}