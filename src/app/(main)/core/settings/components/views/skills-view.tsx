"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Target } from 'lucide-react';

export default function SkillsView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          <CardTitle>Skills</CardTitle>
        </div>
        <CardDescription>
          Manage skills and competency tracking
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Skills management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}