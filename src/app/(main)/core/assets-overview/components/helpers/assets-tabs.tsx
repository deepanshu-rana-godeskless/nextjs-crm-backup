"use client";

import { Package, Recycle, Container } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AssetsTabsProps {
  value: string;
  onChange: (value: string) => void;
}

export function AssetsTabs({ value, onChange }: AssetsTabsProps) {
  return (
    <Tabs value={value} onValueChange={onChange}>
      <TabsList className="inline-flex h-8 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground">
        <TabsTrigger
          value="all"
          className="flex items-center gap-1.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground cursor-pointer"
        >
          <Package className="w-4 h-4" />
          <span>All</span>
        </TabsTrigger>
        <TabsTrigger
          value="consumable"
          className="flex items-center gap-1.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground cursor-pointer"
        >
          <Recycle className="w-4 h-4" />
          <span>Consumable</span>
        </TabsTrigger>
        <TabsTrigger
          value="hardware"
          className="flex items-center gap-1.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground cursor-pointer"
        >
          <Container className="w-4 h-4" />
          <span>Hardware</span>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
