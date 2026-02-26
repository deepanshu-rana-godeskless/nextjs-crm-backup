"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Palette } from 'lucide-react';
import WhiteLabelLayout from '../helpers/white-label/white-label-layout';

export default function WhiteLabelView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <CardTitle>White Label</CardTitle>
        </div>
        <CardDescription>
          Customize the look and feel of your customer‑facing application.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <WhiteLabelLayout />
      </CardContent>
    </Card>
  );
}