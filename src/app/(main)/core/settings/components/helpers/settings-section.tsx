"use client";

import { cn } from '@/lib/utils';

interface SettingsSectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}

export function SettingsSection({ 
  title, 
  description, 
  children, 
  className 
}: SettingsSectionProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {/* Section Header */}
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">
          {title}
        </h2>
        <p className="text-muted-foreground">
          {description}
        </p>
      </div>
      
      {/* Section Content */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {children}
      </div>
    </div>
  );
}