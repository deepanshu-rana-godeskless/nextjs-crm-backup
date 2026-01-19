"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Shield } from 'lucide-react';

export default function RolesView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <CardTitle>Roles</CardTitle>
        </div>
        <CardDescription>
          Define roles and permission levels
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Role management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}