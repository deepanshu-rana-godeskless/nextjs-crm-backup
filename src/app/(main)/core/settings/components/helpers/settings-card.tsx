"use client";

import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface SettingsCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  featured?: boolean;
  className?: string;
}

export function SettingsCard({ 
  title, 
  description, 
  icon: Icon, 
  href, 
  featured = false,
  className 
}: SettingsCardProps) {
  return (
    <Link href={href} className="block group">
      <Card className={cn(
        "h-full transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer border border-border",
        featured && "bg-primary text-primary-foreground",
        className
      )}>
        <CardHeader className="text-center space-y-2 p-6">
          <div className={cn(
            "mx-auto w-12 h-12 rounded-lg flex items-center justify-center mb-2 transition-colors",
            featured 
              ? "bg-primary-foreground/20 text-primary-foreground" 
              : "bg-primary/10 text-primary"
          )}>
            <Icon className="w-6 h-6" />
          </div>
          <CardTitle className={cn(
            "text-lg font-medium group-hover:text-primary transition-colors",
            featured && "text-primary-foreground"
          )}>
            {title}
          </CardTitle>
          <CardDescription className={cn(
            "text-sm leading-relaxed",
            featured && "text-primary-foreground/80"
          )}>
            {description}
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}