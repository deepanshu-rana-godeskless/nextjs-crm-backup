"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Server } from 'lucide-react';

export default function ServerConfigurationView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Server className="w-5 h-5 text-primary" />
          <CardTitle>Server Configuration</CardTitle>
        </div>
        <CardDescription>
          Configure server settings and system parameters
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Server configuration settings will be implemented here.</p>
      </CardContent>
    </Card>
  );
}