"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function EndUserLicenseAgreementView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <CardTitle>End User License Agreement</CardTitle>
        </div>
        <CardDescription>
          View and manage EULA and legal agreements
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">EULA management will be implemented here.</p>
      </CardContent>
    </Card>
  );
}