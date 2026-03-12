"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PlusCircleIcon, MailIcon, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { type NavGroup, type NavMainItem, type NavSubItem } from "@/navigation/sidebar/sidebar-items";

interface NavMainProps {
  readonly items: readonly NavGroup[];
}

const IsComingSoon = () => {
  const t = useTranslations("sidebar");
  return (
    <span className="ml-auto rounded-md bg-gray-200 px-2 py-1 text-xs dark:text-gray-800">{t("soon")}</span>
  );
};

// Recursive component to render sub-items with optional children
const SubItemRenderer = ({
  subItem,
  isActive,
  isSubmenuOpen,
  path,
}: {
  subItem: NavSubItem;
  isActive: (url?: string, children?: NavSubItem[]) => boolean;
  isSubmenuOpen: (children?: NavSubItem[]) => boolean;
  path: string;
}) => {
  const t = useTranslations("sidebar");
  // If item has children (group), render as collapsible
  if (subItem.children && subItem.children.length > 0) {
    const defaultOpenState = isSubmenuOpen(subItem.children);

    return (
      <Collapsible
        key={subItem.title}
        asChild
        defaultOpen={defaultOpenState}
        className="group/collapsible"
      >
        <SidebarMenuSubItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuSubButton aria-disabled={subItem.comingSoon}>
              {subItem.icon && <subItem.icon />}
              <span className="flex-1">{t(subItem.title as any)}</span>
              {subItem.comingSoon && <IsComingSoon />}
              <ChevronRight className="transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
            </SidebarMenuSubButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {subItem.children.map((child) => (
                <SubItemRenderer
                  key={child.title}
                  subItem={child}
                  isActive={isActive}
                  isSubmenuOpen={isSubmenuOpen}
                  path={path}
                />
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuSubItem>
      </Collapsible>
    );
  }

  // If item has URL, render as link
  if (subItem.url) {
    return (
      <SidebarMenuSubItem key={subItem.title}>
        <SidebarMenuSubButton
          aria-disabled={subItem.comingSoon}
          isActive={isActive(subItem.url)}
          asChild
        >
          <Link href={subItem.url} target={subItem.newTab ? "_blank" : undefined}>
            {subItem.icon && <subItem.icon />}
            <span>{subItem.title && t(subItem.title as any)}</span>
            {subItem.comingSoon && <IsComingSoon />}
          </Link>
        </SidebarMenuSubButton>
      </SidebarMenuSubItem>
    );
  }

  // Fallback: render as non-clickable item
  return (
    <SidebarMenuSubItem key={subItem.title}>
      <SidebarMenuSubButton aria-disabled={true}>
        {subItem.icon && <subItem.icon />}
        <span>{subItem.title && t(subItem.title as any)}</span>
        {subItem.comingSoon && <IsComingSoon />}
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
};

const NavItemExpanded = ({
  item,
  isActive,
  isSubmenuOpen,
  path,
}: {
  item: NavMainItem;
  isActive: (url?: string, children?: NavSubItem[]) => boolean;
  isSubmenuOpen: (children?: NavSubItem[]) => boolean;
  path: string;
}) => {
  const t = useTranslations("sidebar");
  // Settings item should be open by default
  const defaultOpenState = item.title === "Settings" ? true : isSubmenuOpen(item.subItems);

  return (
    <Collapsible
      key={item.title}
      asChild
      defaultOpen={defaultOpenState}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          {item.subItems ? (
            <SidebarMenuButton
              disabled={item.comingSoon}
              isActive={isActive(item.url, item.subItems)}
              tooltip={t(item.title as any)}
            >
              {item.icon && <item.icon />}
              <span>{t(item.title as any)}</span>
              {item.comingSoon && <IsComingSoon />}
              <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
            </SidebarMenuButton>
          ) : (
            <SidebarMenuButton
              asChild
              aria-disabled={item.comingSoon}
              isActive={isActive(item.url)}
              tooltip={t(item.title as any)}
            >
              <Link
                href={item.url || "#"}
                target={item.newTab ? "_blank" : undefined}
              >
                {item.icon && <item.icon />}
                <span>{t(item.title as any)}</span>
                {item.comingSoon && <IsComingSoon />}
              </Link>
            </SidebarMenuButton>
          )}
        </CollapsibleTrigger>
        {item.subItems && (
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.subItems.map((subItem) => (
                <SubItemRenderer
                  key={subItem.title}
                  subItem={subItem}
                  isActive={isActive}
                  isSubmenuOpen={isSubmenuOpen}
                  path={path}
                />
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        )}
      </SidebarMenuItem>
    </Collapsible>
  );
};

const NavItemCollapsed = ({
  item,
  isActive,
}: {
  item: NavMainItem;
  isActive: (url?: string, children?: NavSubItem[]) => boolean;
}) => {
  const t = useTranslations("sidebar");
  // Recursively flatten nested children into a single array for the dropdown
  const renderDropdownItems = (items: NavSubItem[]): React.ReactNode[] => {
    return items.flatMap((subItem) => {
      // If has children, render children items instead (flatten)
      if (subItem.children && subItem.children.length > 0) {
        return renderDropdownItems(subItem.children);
      }

      // If has URL, render as dropdown item
      if (subItem.url) {
        return (
          <DropdownMenuItem key={subItem.title} asChild className="cursor-pointer">
            <Link
              href={subItem.url}
              target={subItem.newTab ? "_blank" : undefined}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-foreground hover:bg-sidebar-accent rounded-sm transition-colors"
            >
              {subItem.icon && (
                <subItem.icon className="w-4 h-4 shrink-0 text-sidebar-foreground" />
              )}
              <span className="truncate text-sm flex-1">{t(subItem.title as any)}</span>
              {subItem.comingSoon && <IsComingSoon />}
            </Link>
          </DropdownMenuItem>
        );
      }

      return [];
    });
  };

  return (
    <SidebarMenuItem key={item.title}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            disabled={item.comingSoon}
            tooltip={t(item.title as any)}
            isActive={isActive(item.url, item.subItems)}
          >
            {item.icon && <item.icon />}
            <span>{t(item.title as any)}</span>
            <ChevronRight />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56 space-y-1" side="right" align="start">
          {item.subItems && renderDropdownItems(item.subItems)}
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  );
};

export function NavMain({ items }: NavMainProps) {
  const path = usePathname();
  const { state, isMobile } = useSidebar();
  const t = useTranslations("sidebar");

  const isItemActive = (url?: string, children?: NavSubItem[]): boolean => {
    if (!path) return false;

    // Check direct URL match
    if (url) {
      const basePath = url.split("?")[0];
      if (path === basePath) return true;
    }

    // Recursively check children
    if (children?.length) {
      return children.some((child) => {
        if (child.url) {
          const childPath = child.url.split("?")[0];
          if (path === childPath) return true;
        }
        if (child.children?.length) {
          return isItemActive(undefined, child.children);
        }
        return false;
      });
    }

    return false;
  };

  const isSubmenuOpen = (children?: NavSubItem[]): boolean => {
    if (!path || !children?.length) return false;

    return children.some((child) => {
      if (child.url) {
        const childPath = child.url.split("?")[0];
        if (path.startsWith(childPath)) return true;
      }
      if (child.children?.length) {
        return isSubmenuOpen(child.children);
      }
      return false;
    });
  };

  return (
    <>
      <SidebarGroup>
        <SidebarGroupContent className="flex flex-col gap-2">
          <SidebarMenu>
            <SidebarMenuItem className="flex items-center gap-2">
              <SidebarMenuButton
                tooltip={t("quickCreate")}
                className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground min-w-8 duration-200 ease-linear"
              >
                <PlusCircleIcon />
                <span>{t("quickCreate")}</span>
              </SidebarMenuButton>
              <Button
                size="icon"
                className="h-9 w-9 shrink-0 group-data-[collapsible=icon]:opacity-0"
                variant="outline"
              >
                <MailIcon />
                <span className="sr-only">{t("inbox")}</span>
              </Button>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      {items.map((group) => (
        <SidebarGroup key={group.id}>
          {group.label && <SidebarGroupLabel>{t(group.label as any)}</SidebarGroupLabel>}
          <SidebarGroupContent className="flex flex-col gap-2">
            <SidebarMenu>
              {group.items.map((item) => {
                if (state === "collapsed" && !isMobile) {
                  // If no subItems, just render the button as a link
                  if (!item.subItems) {
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          aria-disabled={item.comingSoon}
                          tooltip={t(item.title as any)}
                          isActive={isItemActive(item.url)}
                        >
                          <Link
                            href={item.url || "#"}
                            target={item.newTab ? "_blank" : undefined}
                          >
                            {item.icon && <item.icon />}
                            <span>{t(item.title as any)}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  }
                  // Otherwise, render the dropdown
                  return (
                    <NavItemCollapsed key={item.title} item={item} isActive={isItemActive} />
                  );
                }
                // Expanded view
                return (
                  <NavItemExpanded
                    key={item.title}
                    item={item}
                    isActive={isItemActive}
                    isSubmenuOpen={isSubmenuOpen}
                    path={path}
                  />
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  );
}
