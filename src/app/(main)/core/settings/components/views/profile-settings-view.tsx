"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { User } from 'lucide-react';

export default function ProfileSettingsView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          <CardTitle>Profile Settings</CardTitle>
        </div>
        <CardDescription>
          Manage user profile and account settings
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Profile settings will be implemented here.</p>
      </CardContent>
    </Card>
  );
}