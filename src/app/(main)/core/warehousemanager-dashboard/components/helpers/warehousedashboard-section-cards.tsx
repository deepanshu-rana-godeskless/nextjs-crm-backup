"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Layers, MapPin, Users, Box } from "lucide-react";
import {
  Card, CardHeader, CardDescription, CardFooter, CardAction,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { authUtils } from "@/lib/auth-utils";
import {
  getConsumableCounts, getLocations, getFieldAgents, getCategories,
} from "../../services";
import type { Scope } from "../../types/warehousemanagerdashboard";
import { safeFetch } from "../../lib/warehousemanager-dashboard-utils";

export { InventoryTypesDrawer } from "./inventory-type-drawer";
export { ConsumablesDrawer, NonConsumablesDrawer } from "./consumables-nonconsumbles-drawer";
export { FieldAgentsDrawer } from "./field-agents-drawer";

import { ScopeToggle } from "./shared-drawer";
import { InventoryTypesDrawer } from "./inventory-type-drawer";
import { ConsumablesDrawer, NonConsumablesDrawer } from "./consumables-nonconsumbles-drawer";
import { FieldAgentsDrawer } from "./field-agents-drawer";

// ── Animated value ─────────────────────────────────────────────────────────────
function AnimatedValue({
  value, loading, keyPrefix = "", className = "", onClick,
}: {
  value: number; loading: boolean; keyPrefix?: string; className?: string; onClick?: () => void;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={keyPrefix + (loading ? "-loading" : value)}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.18 }}
        className={`tabular-nums ${className} ${onClick ? "cursor-pointer hover:text-primary" : ""}`}
        onClick={onClick}
      >
        {loading ? <Spinner className="size-7" /> : value}
      </motion.div>
    </AnimatePresence>
  );
}

// ── Stat card ──────────────────────────────────────────────────────────────────
function StatCard({
  label, tooltip, value, loading, onClick, icon: Icon, colorClass,
}: {
  label: string; tooltip: string; value: number; loading: boolean;
  onClick?: () => void; icon: React.ElementType; colorClass: string;
}) {
  return (
    <Card className="@container/card gap-2 py-4">
      <CardHeader className="px-2">
        <CardDescription className="px-2 text-base">{label}</CardDescription>
        <CardAction>
          <div className={`flex items-center justify-center size-10 rounded-2xl ${colorClass}`}>
            <Icon className="size-5" />
          </div>
        </CardAction>
      </CardHeader>
      <CardFooter className="w-full flex-row items-center gap-0 text-base font-semibold justify-center min-h-[4.5rem]">
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <AnimatedValue
                value={value}
                loading={loading}
                keyPrefix={label}
                className="text-xl font-semibold tabular-nums text-4xl md:text-4xl font-extrabold tracking-tight mt-3 cursor-pointer hover:text-primary"
                onClick={onClick}
              />
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom">{tooltip}</TooltipContent>
        </Tooltip>
      </CardFooter>
    </Card>
  );
}

// ── Types ──────────────────────────────────────────────────────────────────────
type DrawerKey = "inventoryTypes" | "consumables" | "nonConsumables" | "fieldAgents" | null;

type Counts = {
  inventoryTypes: number;
  consumables: number;
  nonConsumables: number;
  locations: number;
  fieldAgents: number;
};

// ── Main component ─────────────────────────────────────────────────────────────
export function InventorySectionCards({
  scope,
  onScopeChange,
}: {
  scope: Scope;
  onScopeChange: (s: Scope) => void;
}) {
  const [counts, setCounts] = useState<Counts>({
    inventoryTypes: 0, consumables: 0, nonConsumables: 0, locations: 0, fieldAgents: 0,
  });
  const [loading, setLoading] = useState(false);
  const [drawer, setDrawer] = useState<DrawerKey>(null);

  useEffect(() => {
    const fetchAll = async () => {
      const token = authUtils.getToken();
      if (!token) return;
      setLoading(true);
      const [consumableRes, locationRes, fieldAgentRes, categoryRes] = await Promise.all([
        safeFetch(getConsumableCounts(token, scope), null),
        safeFetch(getLocations(token, 1, scope), null),
        safeFetch(getFieldAgents(token, 1, scope), null),
        safeFetch(getCategories(token, 1, scope), null),
      ]);
      setCounts({
        inventoryTypes: categoryRes?.data?.[0]?.count ?? 0,
        consumables: consumableRes?.data?.[0]?.consumable_total_in_stock ?? 0,
        nonConsumables: consumableRes?.data?.[0]?.non_consumable_count ?? 0,
        locations: locationRes?.data?.[0]?.count ?? 0,
        fieldAgents: fieldAgentRes?.data?.[0]?.count ?? 0,
      });
      setLoading(false);
    };
    fetchAll();
  }, [scope]);

  const CARDS = [
    {
      key: "inventoryTypes", label: "Inventory Types",
      tooltip: "Click to view all inventory types",
      value: counts.inventoryTypes, clickable: true,
      icon: Layers, colorClass: "bg-blue-500/10 text-blue-600",
    },
    {
      key: "consumables", label: "Consumables",
      tooltip: "Click to view consumable stock",
      value: counts.consumables, clickable: true,
      icon: Box, colorClass: "bg-green-500/10 text-green-600",
    },
    {
      key: "nonConsumables", label: "Non Consumables",
      tooltip: "Click to view non-consumable stock",
      value: counts.nonConsumables, clickable: true,
      icon: Box, colorClass: "bg-purple-500/10 text-purple-600",
    },
    {
      key: "locations", label: "Locations",
      tooltip: "Total warehouse locations",
      value: counts.locations, clickable: false,
      icon: MapPin, colorClass: "bg-orange-500/10 text-orange-600",
    },
    {
      key: "fieldAgents", label: "Field Agents",
      tooltip: "Click to view field agents and their stock",
      value: counts.fieldAgents, clickable: true,
      icon: Users, colorClass: "bg-rose-500/10 text-rose-600",
    },
  ] as const;

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">Inventory Overview</h2>
        <ScopeToggle scope={scope} onChange={onScopeChange} />
      </div>

      <div
        className="grid grid-cols-1 gap-4
          *:data-[slot=card]:bg-gradient-to-t
          *:data-[slot=card]:from-primary/5
          *:data-[slot=card]:to-card
          dark:*:data-[slot=card]:bg-card
          *:data-[slot=card]:shadow-xs
          @xl/main:grid-cols-2
          @5xl/main:grid-cols-5"
      >
        {CARDS.map((card) => (
          <StatCard
            key={card.key}
            label={card.label}
            tooltip={card.tooltip}
            value={card.value}
            loading={loading}
            icon={card.icon}
            colorClass={card.colorClass}
            onClick={card.clickable ? () => setDrawer(card.key as DrawerKey) : undefined}
          />
        ))}
      </div>

      <InventoryTypesDrawer open={drawer === "inventoryTypes"} onClose={() => setDrawer(null)} scope={scope} />
      <ConsumablesDrawer open={drawer === "consumables"} onClose={() => setDrawer(null)} scope={scope} />
      <NonConsumablesDrawer open={drawer === "nonConsumables"} onClose={() => setDrawer(null)} scope={scope} />
      <FieldAgentsDrawer open={drawer === "fieldAgents"} onClose={() => setDrawer(null)} scope={scope} />
    </>
  );
}