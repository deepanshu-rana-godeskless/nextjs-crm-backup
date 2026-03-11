import { useMemo } from "react";
import {
  Section,
  PageKey,
  getPageConfig,
  getPageLabel,
  getPageDescription,
  getPageIcon,
  getPageAction,
  getSectionConfig,
} from "@/config/asset-management-config";

interface UseAssetManagementPageConfigReturn {
  section: Section;
  page?: PageKey;
  sectionLabel: string;
  pageLabel: string;
  pageDescription: string;
  pageIcon: any;
  actionConfig: any;
}

/**
 * Hook to access asset management page configuration
 * Provides easy access to page metadata and settings
 *
 * @example
 * ```tsx
 * const config = useAssetManagementPageConfig("inventory", "type");
 * console.log(config.pageLabel); // "Inventory Type"
 * ```
 */
export function useAssetManagementPageConfig(
  section: Section,
  page?: PageKey
): UseAssetManagementPageConfigReturn {
  return useMemo(() => {
    const sectionConfig = getSectionConfig(section);
    const pageLabel = page ? getPageLabel(section, page) : "";
    const pageDescription = page ? getPageDescription(section, page) : "";
    const pageIcon = page ? getPageIcon(section, page) : null;
    const actionConfig = page ? getPageAction(section, page) : null;

    return {
      section,
      page,
      sectionLabel: sectionConfig.label,
      pageLabel,
      pageDescription,
      pageIcon,
      actionConfig,
    };
  }, [section, page]);
}
