"use client";

import { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StepCardProps {
  title: string;
  description: string;
  icon?: any;
  stepNumber?: number;
  badge?: string;
  children: ReactNode;
  className?: string;
  headerExtra?: ReactNode;
}

export function StepCard({
  title,
  description,
  icon: Icon,
  stepNumber,
  badge,
  children,
  className,
  headerExtra,
}: StepCardProps) {
  return (
    <Card className={cn("bg-card border shadow-sm", className)}>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {(Icon || stepNumber !== undefined) && (
              <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                {Icon ? <Icon className="h-5 w-5" /> : <span className="text-sm font-bold">{stepNumber}</span>}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{title}</CardTitle>
                {badge && (
                  <Badge variant="secondary" className="text-xs">
                    {badge}
                  </Badge>
                )}
              </div>
              <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
            </div>
          </div>
          {headerExtra && <div className="shrink-0">{headerExtra}</div>}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
