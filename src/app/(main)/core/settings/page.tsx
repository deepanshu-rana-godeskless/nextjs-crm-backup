"use client"
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SETTINGS_SECTIONS, getVisibleCategoriesForSection } from './lib/settings-config';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scrollTo = searchParams.get('scrollTo');

  // handling scroll to section when scrollTo query param exists
  useEffect(() => {
    if (scrollTo) {
      // small delay to ensure DOM is fully rendered
      const timer = setTimeout(() => {
        const element = document.getElementById(scrollTo);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [scrollTo]);

  const handleCardClick = (categoryKey: string) => {
    router.push(`/core/settings/${categoryKey}`);
  };

  return (
    <div className="flex flex-col gap-6 p-0">
      {/* Settings Sections */}
      <div className="space-y-8 scroll-smooth">
        {Object.entries(SETTINGS_SECTIONS).map(([sectionKey, section]) => {
          const visibleCategories = getVisibleCategoriesForSection(sectionKey as any);
          if (visibleCategories.length === 0) return null;
          return (
            <div key={sectionKey} id={sectionKey} className="space-y-4 scroll-mt-12">
            {/* Section Header */}
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-foreground">
                  {section.title}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {section.description}
                </p>
              </div>

            {/* Settings Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {visibleCategories.map((category) => (
                  <div
                    key={category.id}
                    onClick={() => handleCardClick(category.id)}
                    className="block group cursor-pointer"
                  >
                    <Card
                      className={cn(
                        "h-full min-h-[105px] cursor-pointer border border-border rounded-sm transition-colors",
                        "hover:border-primary/40 hover:bg-muted/40 py-3",
                        "w-full max-w-xl",
                        (category as any).featured && "bg-primary/5 border-primary/30"
                      )}
                    >
                      <CardHeader className="flex flex-row items-start gap-2.5 p-2.5 sm:p-3"> {/* Further reduced padding */}
                        {/* Icon */}
                        <div
                          className={cn(
                            "shrink-0 w-8 h-8 rounded-md flex items-center justify-center", // Even smaller icon container
                            (category as any).featured
                              ? "bg-primary/15 text-primary"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          <category.icon className="w-5 h-5" />
                        </div>
                        {/* Content */}
                        <div className="flex flex-col text-left space-y-2 min-w-0">
                          <CardTitle
                            className={cn(
                              "text-md font-semibold leading-tight truncate",
                              (category as any).featured && "text-primary"
                            )}
                          >
                            {category.title}
                          </CardTitle>
                          <CardDescription
                            className={cn(
                              "text-xs sm:text-xs text-muted-foreground leading-tight line-clamp-2", // Tighter line height
                              (category as any).featured && "text-primary/70"
                            )}
                          >
                            {category.description}
                          </CardDescription>
                        </div>
                      </CardHeader>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}