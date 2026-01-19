"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Users } from 'lucide-react';

export default function RequestorsView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <CardTitle>Requestors</CardTitle>
        </div>
        <CardDescription>
          Manage requestor accounts and permissions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Requestor management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}