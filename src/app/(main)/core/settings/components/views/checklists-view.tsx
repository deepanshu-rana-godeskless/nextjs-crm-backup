"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { CheckSquare } from 'lucide-react';

export default function ChecklistsView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-primary" />
          <CardTitle>Checklists</CardTitle>
        </div>
        <CardDescription>
          Create and manage task checklists
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Checklists management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}