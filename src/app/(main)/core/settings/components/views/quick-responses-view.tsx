"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

export default function QuickResponsesView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          <CardTitle>Quick Responses</CardTitle>
        </div>
        <CardDescription>
          Configure quick response templates and messages
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Quick response templates will be implemented here.</p>
      </CardContent>
    </Card>
  );
}