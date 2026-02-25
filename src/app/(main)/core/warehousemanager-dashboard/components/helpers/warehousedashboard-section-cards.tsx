"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
import {
  safeFetch,
  INVENTORY_CARDS,
  INVENTORY_COUNTS_EMPTY,
  type DrawerKey,
  type InventoryCounts,
} from "../../lib/warehousemanager-dashboard-utils";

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
  label,
  subtitle,
  tooltip,
  value,
  loading,
  onClick,
  icon: Icon,
  iconBg,
  iconColor,
}: {
  label: string;
  subtitle: string;
  tooltip: string;
  value: number;
  loading: boolean;
  onClick?: () => void;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <Card className="px-6 py-5 rounded-2xl">
      <div className="flex items-center justify-between">
        
        {/* LEFT SIDE */}
        <div className="flex flex-col">
          <p className="text-m font-medium text-muted-foreground">
            {label}
          </p>

          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <AnimatedValue
                  value={value}
                  loading={loading}
                  keyPrefix={label}
                   className="text-xl font-semibold tabular-nums text-4xl md:text-4xl font-extrabold tracking-tight mt-3"
                  onClick={onClick}
                />
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom">{tooltip}</TooltipContent>
          </Tooltip>

          <p className="text-xs text-muted-foreground mt-1">
            {subtitle}
          </p>
        </div>

        {/* RIGHT SIDE ICON */}
        <div
          className={`flex-shrink-0 flex items-center justify-center size-10 rounded-xl ${iconBg}`}
        >
          <Icon className={`size-5 ${iconColor}`} />
        </div>

      </div>
    </Card>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export function InventorySectionCards({
  scope,
  onScopeChange,
}: {
  scope: Scope;
  onScopeChange: (s: Scope) => void;
}) {
  const [counts, setCounts] = useState<InventoryCounts>(INVENTORY_COUNTS_EMPTY);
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

  return (
    <>
      {/* Fix 1: removed "Inventory Overview" label — toggle only */}
      <div className="flex items-center justify-end">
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
        {INVENTORY_CARDS.map((card) => (
          <StatCard
            key={card.key}
            label={card.label}
            subtitle={card.subtitle}
            tooltip={card.tooltip}
            value={counts[card.key]}
            loading={loading}
            icon={card.icon}
            iconBg={card.iconBg}
            iconColor={card.iconColor}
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