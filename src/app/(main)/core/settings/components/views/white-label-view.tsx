"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Palette } from 'lucide-react';
import WhiteLabelLayout from '../helpers/white-label/white-label-layout';

export default function WhiteLabelView() {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Palette className="w-5 h-5 text-primary shrink-0" />
        <h2 className="text-lg font-semibold truncate">White Label</h2>
      </div>

      <p className="text-sm text-muted-foreground truncate mt-1">
        Customize the look and feel of your customer-facing application.
      </p>

      <WhiteLabelLayout />
    </div>
  );
}