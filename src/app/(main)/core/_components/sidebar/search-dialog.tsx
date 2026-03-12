"use client";
import * as React from "react";
import { LayoutDashboard, ChartBar, Gauge, ShoppingBag, GraduationCap, Forklift, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";


type SearchItem = {
  group: string;
  icon: React.ElementType;
  labelKey: string;
  href: string;
  disabled?: boolean;
};

const searchItems: SearchItem[] = [
  { group: "dashboards", icon: LayoutDashboard, labelKey: "dashboard", href: "/core/dashboard" },
  { group: "dashboards", icon: ChartBar, labelKey: "tickets", href: "/core/tickets" },
];

export function SearchDialog() {
  const [open, setOpen] = React.useState(false);
  const t = useTranslations("sidebar");
  const tCommon = useTranslations("common");
  const router = useRouter();
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "j" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <>
      <Button
        variant="link"
        className="text-muted-foreground !px-0 font-normal hover:no-underline"
        onClick={() => setOpen(true)}
      >
        <Search className="size-4" />
        {t("searchPage")}
        <kbd className="bg-muted inline-flex h-5 items-end gap-1 rounded border px-1.5 text-[10px] font-medium select-none">
          <span className="text-xs">⌘</span>J
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder={t("searchPlaceholder")} />
        <CommandList>
          <CommandEmpty>{tCommon("noResults")}</CommandEmpty>
          {[...new Set(searchItems.map((item) => item.group))].map((group, i) => (
            <React.Fragment key={group}>
              {i !== 0 && <CommandSeparator />}
              <CommandGroup heading={t(group as any)} key={group}>
                {searchItems
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <CommandItem
                      className="!py-1.5"
                      key={item.labelKey}
                      disabled={item.disabled}
                      onSelect={() => {
                        setOpen(false);
                        if (!item.disabled && item.href) {
                          router.push(item.href);
                        }
                      }}
                    >
                      {item.icon && <item.icon />}
                      <span>{t(item.labelKey as any)}</span>
                    </CommandItem>
                  ))}
              </CommandGroup>
            </React.Fragment>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
