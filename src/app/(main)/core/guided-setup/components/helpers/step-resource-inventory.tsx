"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowLeftRight, Package, Warehouse, ArrowRight } from "lucide-react";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";
import { AddResourceInventoryDialog } from "../../../resources/inventory/components/helpers/add-resource-inventory-dialog";

interface StepResourceInventoryProps {
  onComplete: () => void;
}

export function StepResourceInventory({ onComplete }: StepResourceInventoryProps) {
  const { completeStep } = useGuidedSetupStore();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [mappingCount, setMappingCount] = React.useState(0);

  const handleSuccess = async () => {
    setMappingCount((prev) => prev + 1);
  };

  const handleMarkComplete = () => {
    if (mappingCount === 0) {
      // This step is required, but let user complete if they want to skip
    }
    completeStep(8, { mappingCount });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="success" title="Time to place your inventory in a resource 📦">
        This is where <strong>inventory meets storage</strong>. You&apos;ll assign physical
        inventory items to specific resources (warehouses or mobile units) — making them trackable
        at their actual location.
      </InfoCallout>

      {/* Visual animation concept */}
      <div className="rounded-xl border bg-card p-6">
        <div className="flex items-center justify-center gap-4">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
              <Package className="h-7 w-7 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-xs font-medium">Inventory Item</p>
            <p className="text-[10px] text-muted-foreground">Dell Latitude #42</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <ArrowRight className="h-5 w-5 text-primary animate-pulse" />
            <p className="text-[10px] text-muted-foreground font-medium">Assign to</p>
          </div>
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/30">
              <Warehouse className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-xs font-medium">Resource</p>
            <p className="text-[10px] text-muted-foreground">Mumbai Warehouse</p>
          </div>
        </div>
      </div>

      <InfoCallout variant="info" title="How it works">
        <ol className="list-decimal ml-4 mt-1 space-y-1">
          <li>Click &quot;Add Resource Inventory&quot; below</li>
          <li>Pick a resource (warehouse or mobile)</li>
          <li>Browse available products and select an asset</li>
          <li>Confirm the assignment</li>
        </ol>
      </InfoCallout>

      <StepCard
        title="Map Inventory to Resources"
        description="Assign inventory items to their storage resources. Click the button below to open the mapping dialog."
        icon={ArrowLeftRight}
        stepNumber={8}
      >
        <div className="space-y-4">
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <ArrowLeftRight className="h-4 w-4" />
            Add Resource Inventory
          </Button>

          {mappingCount > 0 && (
            <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              {mappingCount} mapping{mappingCount !== 1 ? "s" : ""} created successfully
            </div>
          )}
        </div>
      </StepCard>

      {/* The existing self-contained dialog */}
      <AddResourceInventoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={handleSuccess}
      />

      <div className="flex justify-end">
        <Button onClick={handleMarkComplete} disabled={mappingCount === 0} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {mappingCount > 0 ? "Continue to next step" : "Create a mapping to continue"}
        </Button>
      </div>
    </div>
  );
}
