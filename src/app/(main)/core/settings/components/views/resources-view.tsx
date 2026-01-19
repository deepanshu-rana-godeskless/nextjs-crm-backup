"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';

export default function ResourcesView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary" />
          <CardTitle>Resources</CardTitle>
        </div>
        <CardDescription>
          Manage company resources and allocations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Resources management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}