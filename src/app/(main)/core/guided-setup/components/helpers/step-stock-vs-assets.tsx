"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  BookOpen,
  Package,
  ShieldCheck,
  Table2,
  ArrowDown,
  Layers,
} from "lucide-react";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepStockVsAssetsProps {
  onComplete: () => void;
}

const STOCK_FEATURES = [
  "Aggregated counts of unassigned inventory",
  "Grouped by Inventory Type and Product Catalog",
  "Shows total available quantity per product",
  "Filter by warehouse / resource location",
  "Quick view for replenishment planning",
];

const ASSET_FEATURES = [
  "Individual serial-level tracking of each item",
  "Tracks status: Deployed, Faulty, EOL",
  "Shows assignment history and current holder",
  "Enables audit trail per physical unit",
  "Filter by resource, status, or product",
];

export function StepStockVsAssets({ onComplete }: StepStockVsAssetsProps) {
  const { completeStep } = useGuidedSetupStore();

  const handleComplete = () => {
    completeStep(10, { acknowledged: true });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="help" title="Final concept!">
        Understanding the difference between <strong>Stock</strong> and <strong>Assets</strong> is
        key to using the CRM&apos;s inventory features effectively. Let&apos;s break it down.
      </InfoCallout>

      {/* Side-by-side comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Stock Card */}
        <div className="rounded-xl border-2 border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/40">
              <Package className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Stock Table</h3>
              <p className="text-xs text-muted-foreground">Quantity-based view</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Think of Stock as the <strong>&quot;bird&apos;s-eye view&quot;</strong>. It shows how
            many units of each product you have, summarised by type and location — without worrying
            about individual serial numbers.
          </p>
          <div className="space-y-2">
            {STOCK_FEATURES.map((feat, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-200 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                  {i + 1}
                </div>
                <p className="text-xs text-muted-foreground">{feat}</p>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-blue-100/60 dark:bg-blue-900/20 p-3">
            <div className="flex items-center gap-2 mb-1">
              <Table2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Example</p>
            </div>
            <p className="text-xs text-blue-700/80 dark:text-blue-300/80">
              &quot;Mumbai Warehouse has <strong>15</strong> Dell Latitude laptops in stock&quot;
            </p>
          </div>
        </div>

        {/* Asset Card */}
        <div className="rounded-xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/40">
              <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Asset Table</h3>
              <p className="text-xs text-muted-foreground">Unit-level tracking</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Think of Assets as the <strong>&quot;zoom-in view&quot;</strong>. Each row is one
            physical unit with its own serial number, status, current holder, and full lifecycle
            trail.
          </p>
          <div className="space-y-2">
            {ASSET_FEATURES.map((feat, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-200 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                  {i + 1}
                </div>
                <p className="text-xs text-muted-foreground">{feat}</p>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-emerald-100/60 dark:bg-emerald-900/20 p-3">
            <div className="flex items-center gap-2 mb-1">
              <Table2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Example</p>
            </div>
            <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80">
              &quot;Dell Latitude SN-4217 is <strong>Deployed</strong> to Jane Doe at
              Pune&quot;
            </p>
          </div>
        </div>
      </div>

      {/* Relationship diagram */}
      <StepCard
        title="How they connect"
        description="Stock and Assets are two lenses on the same inventory data. Here's how they relate."
        icon={Layers}
        stepNumber={10}
      >
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <Package className="h-5 w-5 text-blue-500 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium">Stock records</p>
              <p className="text-xs text-muted-foreground">
                Created when you add inventory items to a resource
              </p>
            </div>
          </div>
          <div className="flex justify-center">
            <ArrowDown className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium">Asset records</p>
              <p className="text-xs text-muted-foreground">
                Created when stock items are deployed or individually tracked
              </p>
            </div>
          </div>
          <InfoCallout variant="tip" title="Pro tip">
            Use the <strong>Stock</strong> view for quick inventory checks and the{" "}
            <strong>Asset</strong> view for audit and compliance tasks.
          </InfoCallout>
        </div>
      </StepCard>

      <InfoCallout variant="success" title="You're all set!">
        That&apos;s everything you need to know to get started with GoDeskless Asset Management. After this,
        you&apos;ll see a completion summary and can start using the FieldLink CRM&apos;s asset management at full capacity!
      </InfoCallout>

      {/* <div className="flex justify-end">
        <Button onClick={handleComplete} className="gap-2 cursor-pointer">
          <CheckCircle2 className="h-4 w-4" />
          Finish Setup
        </Button>
      </div> */}
    </div>
  );
}
