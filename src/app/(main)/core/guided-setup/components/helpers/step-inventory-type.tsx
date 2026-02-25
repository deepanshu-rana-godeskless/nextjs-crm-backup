"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { ExampleChips } from "../shared/example-chips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, CheckCircle2, Tag } from "lucide-react";
import { toast } from "sonner";
import { createInventoryType } from "../../services";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepInventoryTypeProps {
  onComplete: () => void;
}

export function StepInventoryType({ onComplete }: StepInventoryTypeProps) {
  const { completeStep } = useGuidedSetupStore();

  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [createdTypes, setCreatedTypes] = React.useState<string[]>([]);

  const isNameEmpty = !name || !name.trim();

  const handleSubmit = async () => {
    if (isNameEmpty) {
      toast.error("Please enter a name for the inventory type");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      const response = await createInventoryType(token, {
        name: name.trim(),
        description: description.trim() || null,
      });

      if (!response.status) {
        throw new Error(response.error?.detail || response.error?.message || "Failed to create inventory type");
      }

      setCreatedTypes((prev) => [...prev, name.trim()]);
      toast.success(`Inventory type "${name.trim()}" created successfully`);
      setName("");
      setDescription("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkComplete = () => {
    if (createdTypes.length === 0) {
      toast.error("Please create at least one inventory type before continuing");
      return;
    }
    completeStep(1, { createdTypes });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Explanation */}
      <InfoCallout variant="tip" title="What are Inventory Types?">
        Inventory types are the top-level categories for your assets. Think of them as
        broad groupings — <strong>Hardware</strong>, <strong>Consumables</strong>,{" "}
        <strong>Electronics</strong>, <strong>Furniture</strong>, <strong>Tools</strong>, etc. Every product and
        inventory item you create later will belong to one of these types.
      </InfoCallout>

      <ExampleChips
        label="Common examples"
        items={["Consumable","Hardware", "Electronics", "Furniture", "Tools", "Networking", "Office Supplies"]}
      />

      {/* Form Card */}
      <StepCard
        title="Create an Inventory Type"
        description="Give your inventory type a name and optional description. You can create multiple types."
        icon={Tag}
        stepNumber={1}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="inv-type-name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="inv-type-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Consumable"
                maxLength={100}
                disabled={isSubmitting}
                onKeyDown={(e) => e.key === "Enter" && !isNameEmpty && handleSubmit()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inv-type-desc">Description</Label>
              <Textarea
                id="inv-type-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description (optional)"
                maxLength={1000}
                disabled={isSubmitting}
                className="min-h-[38px] resize-none"
                rows={1}
              />
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={isNameEmpty || isSubmitting}
            size="sm"
            className="gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Create Type
              </>
            )}
          </Button>
        </div>
      </StepCard>

      {/* Created Types */}
      {createdTypes.length > 0 && (
        <div className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
              Created {createdTypes.length} type{createdTypes.length !== 1 ? "s" : ""}
            </p>
          </div>
          <ExampleChips items={createdTypes} />
          <p className="text-xs text-muted-foreground">
            You can add more types now or continue to the next step. More types can also be added later.
          </p>
        </div>
      )}

      {/* Complete Step Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleMarkComplete}
          disabled={createdTypes.length === 0}
          className="gap-2 cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" />
          {createdTypes.length > 0 ? `Continue with ${createdTypes.length} type${createdTypes.length !== 1 ? "s" : ""}` : "Create a type to continue"}
        </Button>
      </div>
    </div>
  );
}
