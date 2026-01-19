"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Palette } from 'lucide-react';

export default function WhiteLabelView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <CardTitle>White Label</CardTitle>
        </div>
        <CardDescription>
          Customize branding and white-label settings
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">White label customization will be implemented here.</p>
      </CardContent>
    </Card>
  );
}