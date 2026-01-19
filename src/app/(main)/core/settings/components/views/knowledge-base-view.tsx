"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { BookOpen } from 'lucide-react';

export default function KnowledgeBaseView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <CardTitle>Knowledge Base</CardTitle>
        </div>
        <CardDescription>
          Manage knowledge base articles and documentation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Knowledge base management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}