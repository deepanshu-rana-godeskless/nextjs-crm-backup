"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Users } from 'lucide-react';

export default function GroupsView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <CardTitle>Groups</CardTitle>
        </div>
        <CardDescription>
          Create and manage user groups and teams
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Group management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}