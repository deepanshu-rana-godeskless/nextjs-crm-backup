"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import {Breadcrumb,BreadcrumbItem,BreadcrumbLink,BreadcrumbList,BreadcrumbPage,BreadcrumbSeparator,} from "@/components/ui/breadcrumb";
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";
import { Ellipsis } from "lucide-react";
import {SETTINGS_CATEGORIES, SETTINGS_SECTIONS, getSectionForCategory, type SettingsCategory, type SettingsSectionKey,} from "../lib/settings-config";

interface SettingsBreadcrumbProps {
  /** The current category slug (e.g. "agents"). Omit for the main settings page. */
  categoryId?: string;
}

export function SettingsBreadcrumb({ categoryId }: SettingsBreadcrumbProps) {
  const sectionData = categoryId ? getSectionForCategory(categoryId) : null;
  const categoryConfig = categoryId
    ? SETTINGS_CATEGORIES[categoryId as SettingsCategory]
    : null;

  const allSections = Object.entries(SETTINGS_SECTIONS) as [
    SettingsSectionKey,
    (typeof SETTINGS_SECTIONS)[SettingsSectionKey],
  ][];

  // Items in the current section (for the category dropdown)
  const sectionItems = sectionData
    ? sectionData.section.items
        .map((id) => ({
          id,
          config: SETTINGS_CATEGORIES[id as SettingsCategory],
        }))
        .filter((item) => item.config)
    : [];

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {/* ── 1. Admin Settings (always links back to /core/settings) ── */}
        <BreadcrumbItem>
          {categoryId ? (
            <BreadcrumbLink asChild>
              <Link
                href="/core/settings"
                className="flex items-center gap-1.5"
              >
                <Settings className="size-3.5" />
                Admin Settings
              </Link>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage className="flex items-center gap-1.5">
              <Settings className="size-3.5" />
              Admin Settings
            </BreadcrumbPage>
          )}
        </BreadcrumbItem>

        {/* ── 2. Section name + dropdown (only on category pages) ── */}
        {sectionData && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors outline-none cursor-pointer">
                  <sectionData.section.icon className="size-3.5" />
                  {sectionData.section.title}
                  <Ellipsis className="size-3 cursor-pointer" />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start" className="w-72">
                  {allSections.map(([key, section]) => (
                    <DropdownMenuItem key={key} asChild>
                      <Link
                        href={`/core/settings?scrollTo=${key}`}
                        className="flex items-start gap-3 p-2 cursor-pointer"
                      >
                        <div className="shrink-0 mt-0.5 flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                          <section.icon className="size-4" />
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="text-sm font-medium leading-tight truncate">
                            {section.title}
                          </span>
                          <span className="text-xs text-muted-foreground leading-tight line-clamp-1">
                            {section.description}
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

        {/* ── 3. Category name + dropdown (only on category pages) ── */}
        {categoryConfig && sectionData && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 text-sm text-foreground font-normal outline-none hover:text-foreground/80 transition-colors cursor-pointer">
                  <categoryConfig.icon className="size-3.5" />
                  {categoryConfig.title}
                  <Ellipsis className="size-3 cursor-pointer" />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="start" className="w-72 max-h-80 overflow-y-auto">
                  {sectionItems.map(({ id, config }) => (
                    <DropdownMenuItem
                      key={id}
                      asChild
                      className={
                        id === categoryId
                          ? "bg-accent text-accent-foreground"
                          : ""
                      }
                    >
                      <Link
                        href={`/core/settings/${id}`}
                        className="flex items-start gap-3 p-2 cursor-pointer"
                      >
                        <div className="shrink-0 mt-0.5 flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                          <config.icon className="size-4" />
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="text-sm font-medium leading-tight truncate">
                            {config.title}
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
      </BreadcrumbList>
    </Breadcrumb>
  );
}
