"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { UserCheck } from 'lucide-react';

export default function AgentsView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-primary" />
          <CardTitle>Agents</CardTitle>
        </div>
        <CardDescription>
          Manage agent accounts and assignments
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Agent management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}