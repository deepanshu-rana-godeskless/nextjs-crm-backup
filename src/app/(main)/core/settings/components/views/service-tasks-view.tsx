"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ClipboardList } from 'lucide-react';

export default function ServiceTasksView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-primary" />
          <CardTitle>Service Tasks</CardTitle>
        </div>
        <CardDescription>
          Configure service tasks and workflows
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Service tasks management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}