"use client";

import { ReactNode } from "react";
import { Section, PageKey } from "@/config/asset-management-config";
import { SectionBreadcrumb } from "./section-breadcrumb";
import { PageHeader } from "./page-header";

export interface PageLayoutProps {
  section: Section;
  page?: PageKey;
  children: ReactNode;
  onAction?: () => void;
  customTitle?: string;
  customDescription?: string;
}

/**
 * Page layout wrapper that provides breadcrumb and header for asset management pages.
 * This is the main component to wrap your page content with.
 *
 * @example
 * ```tsx
 * export default function InventoryTypePage() {
 *   return (
 *     <PageLayout section="inventory" page="type">
 *       <YourPageContent />
 *     </PageLayout>
 *   );
 * }
 * ```
 */
export function PageLayout({
  section,
  page,
  children,
  onAction,
  customTitle,
  customDescription,
}: PageLayoutProps) {
  return (
    <div className="flex flex-col gap-6">
      <SectionBreadcrumb section={section} page={page} />
      {page && (
        <PageHeader
          section={section}
          page={page}
          onAction={onAction}
          customTitle={customTitle}
          customDescription={customDescription}
        />
      )}
      {children}
    </div>
  );
}
