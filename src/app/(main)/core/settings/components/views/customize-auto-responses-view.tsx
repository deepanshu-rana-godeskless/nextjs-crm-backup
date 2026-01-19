"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Bot } from 'lucide-react';

export default function CustomizeAutoResponsesView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          <CardTitle>Customize Auto Responses</CardTitle>
        </div>
        <CardDescription>
          Set up automated response messages and workflows
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Auto response customization will be implemented here.</p>
      </CardContent>
    </Card>
  );
}