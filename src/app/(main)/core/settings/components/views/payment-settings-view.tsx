"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { CreditCard } from 'lucide-react';

export default function PaymentSettingsView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          <CardTitle>Payment Settings</CardTitle>
        </div>
        <CardDescription>
          Configure payment methods and billing settings
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Payment configuration will be implemented here.</p>
      </CardContent>
    </Card>
  );
}