"use client";

import { Button } from "@/components/ui/button";
import { Section, PageKey, getPageConfig, getPageAction } from "@/config/asset-management-config";
import { LucideIcon } from "lucide-react";

export interface PageHeaderProps {
  section: Section;
  page: PageKey;
  onAction?: () => void;
  customTitle?: string;
  customDescription?: string;
}

export function PageHeader({
  section,
  page,
  onAction,
  customTitle,
  customDescription,
}: PageHeaderProps) {
  const pageConfig = getPageConfig(section, page);
  const actionConfig = getPageAction(section, page);

  if (!pageConfig) {
    return null;
  }

  const title = customTitle || pageConfig.label;
  const description = customDescription || pageConfig.description;
  const Icon = pageConfig.icon as LucideIcon | undefined;
  const ActionIcon = actionConfig?.icon as LucideIcon | undefined;

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
