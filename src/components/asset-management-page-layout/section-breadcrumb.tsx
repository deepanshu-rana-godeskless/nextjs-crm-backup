"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Ellipsis } from "lucide-react";
import {
  Section,
  PageKey,
  ASSET_MANAGEMENT_SECTIONS,
  getSectionPages,
  getPageConfig,
} from "@/config/asset-management-config";

export interface SectionBreadcrumbProps {
  section: Section;
  page?: PageKey;
}

/**
 * Mapping of section IDs to their first page paths
 */
const SECTION_FIRST_PAGE_PATHS: Record<Section, string> = {
  inventory: "/core/inventory/type",
  resources: "/core/resources/type",
  "assets-overview": "/core/assets-overview",
  "guided-setup": "/core/guided-setup",
  distribution: "/core/distribution/inventory",
};

/**
 * Ordered list of sections for breadcrumb
 */
const SECTION_ORDER: Section[] = [
  "assets-overview",
  "guided-setup",
  "inventory",
  "resources",
  "distribution",
];

/**
 * Mapping of pages to their paths within sections
 */
const PAGE_PATHS: Record<Section, Record<string, string>> = {
  inventory: {
    type: "/core/inventory/type",
    catalog: "/core/inventory/catalog",
    inventory: "/core/inventory/inventory",
    assets: "/core/inventory/assets",
    stock: "/core/inventory/stock",
  },
  resources: {
    type: "/core/resources/type",
    resources: "/core/resources/resources",
    field: "/core/resources/field",
    warehouse: "/core/resources/warehouse",
    inventory: "/core/resources/inventory",
  },
  distribution: {
    "inventory-distribution": "/core/distribution/inventory",
    "inventory-map-view": "/core/distribution/map",
  },
  "assets-overview": {
    overview: "/core/assets-overview",
  },
  "guided-setup": {
    setup: "/core/guided-setup",
  },
};

export function SectionBreadcrumb({ section, page }: SectionBreadcrumbProps) {
  const pathname = usePathname();
  const sectionConfig = ASSET_MANAGEMENT_SECTIONS[section];
  const pageConfig = page ? getPageConfig(section, page) : null;
  const sectionPages = getSectionPages(section);

  if (!sectionConfig) {
    return null;
  }

  const sectionLabel = sectionConfig.label;
  const pageLabel = pageConfig?.label || "";
  const SectionIcon = sectionConfig.icon;
  const PageIcon = pageConfig?.icon;

  // All available sections for the dropdown, ordered correctly
  const allSections = SECTION_ORDER.map((sectionId) => ({
    id: sectionId,
    config: ASSET_MANAGEMENT_SECTIONS[sectionId],
  }));

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {/* ── 1. Asset Management (links to assets-overview) ── */}
        <BreadcrumbItem>
          {section ? (
            <BreadcrumbLink asChild>
              <Link href="/core/assets-overview" className="flex items-center gap-1.5">
                Asset Management
              </Link>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage>Asset Management</BreadcrumbPage>
          )}
        </BreadcrumbItem>

        {/* ── 2. Section name + dropdown (all sections) ── */}
        {section && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors outline-none cursor-pointer">
                  <SectionIcon className="size-3.5" />
                  {sectionLabel}
                  <Ellipsis className="size-3 cursor-pointer" />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start" className="w-72">
                  {allSections.map(({ id, config }) => (
                    <DropdownMenuItem key={id} asChild>
                      <Link
                        href={SECTION_FIRST_PAGE_PATHS[id]}
                        className="flex items-start gap-3 p-2 cursor-pointer"
                      >
                        <div className="shrink-0 mt-0.5 flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                          <config.icon className="size-4" />
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="text-sm font-medium leading-tight truncate">
                            {config.label}
                          </span>
                          <span className="text-xs text-muted-foreground leading-tight line-clamp-1">
                            {config.description}
                          </span>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </BreadcrumbItem>
          </>
        )}

        {/* ── 3. Current Page with Dropdown (pages in section) ── */}
        {page && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {sectionPages.length > 1 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center gap-2 text-sm text-foreground font-normal outline-none hover:text-foreground/80 transition-colors cursor-pointer">
                    {PageIcon && <PageIcon className="size-3.5" />}
                    {pageLabel}
                    <Ellipsis className="size-3 cursor-pointer" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-72 max-h-80 overflow-y-auto">
                    {sectionPages.map(({ id, config }) => (
                      <DropdownMenuItem
                        key={id}
                        asChild
                        className={
                          id === page ? "bg-accent text-accent-foreground" : ""
                        }
                      >
                        <Link href={PAGE_PATHS[section][id as string]}>
                          <div className="flex items-start gap-3 p-2 cursor-pointer">
                            <div className="shrink-0 mt-0.5 flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                              {config.icon && (
                                <config.icon className="size-4" />
                              )}
                            </div>
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="text-sm font-medium leading-tight truncate">
                                {config.label}
                              </span>
                              <span className="text-xs text-muted-foreground leading-tight line-clamp-1">
                                {config.description}
                              </span>
                            </div>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <BreadcrumbPage className="flex items-center gap-1.5">
                  {PageIcon && <PageIcon className="size-3.5" />}
                  {pageLabel}
                </BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
