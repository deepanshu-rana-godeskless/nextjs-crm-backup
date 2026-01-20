"use client";

import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SETTINGS_SECTIONS, SETTINGS_CATEGORIES } from './lib/settings-config';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const router = useRouter();

  const handleCardClick = (categoryKey: string) => {
    router.push(`/core/settings/${categoryKey}`);
  };

  return (
    <div className="flex flex-col gap-6 p-2">
      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Admin Settings</h1>
        <p className="text-muted-foreground text-lg">
          Manage your application settings and configuration
        </p>
      </div>

      {/* Settings Sections */}
      <div className="space-y-8">
        {Object.entries(SETTINGS_SECTIONS).map(([sectionKey, section]) => (
          <div key={sectionKey} className="space-y-4">
            {/* Section Header */}
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-foreground">
                {section.title}
              </h2>
              <p className="text-muted-foreground">
                {section.description}
              </p>
            </div>
            
            {/* Settings Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {section.items.map((categoryKey) => {
                const category = SETTINGS_CATEGORIES[categoryKey as keyof typeof SETTINGS_CATEGORIES];
                
                if (!category) return null;
                
                return (
                  <div
                    key={categoryKey} 
                    onClick={() => handleCardClick(categoryKey)}
                    className="block group cursor-pointer"
                  >
                    <Card className={cn(
                      "h-full transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer border border-border",
                      (category as any).featured && "bg-primary text-primary-foreground"
                    )}>
                      <CardHeader className="text-center space-y-2 p-6">
                        <div className={cn(
                          "mx-auto w-12 h-12 rounded-lg flex items-center justify-center mb-2 transition-colors",
                          (category as any).featured 
                            ? "bg-primary-foreground/20 text-primary-foreground" 
                            : "bg-primary/10 text-primary"
                        )}>
                          <category.icon className="w-6 h-6" />
                        </div>
                        <CardTitle className={cn(
                          "text-lg font-medium group-hover:text-primary transition-colors",
                          (category as any).featured && "text-primary-foreground"
                        )}>
                          {category.title}
                        </CardTitle>
                        <CardDescription className={cn(
                          "text-sm leading-relaxed",
                          (category as any).featured && "text-primary-foreground/80"
                        )}>
                          {category.description}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}