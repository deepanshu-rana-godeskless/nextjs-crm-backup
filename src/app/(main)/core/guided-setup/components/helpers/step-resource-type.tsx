"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2, Plus, CheckCircle2, Settings, Warehouse, Truck } from "lucide-react";
import { toast } from "sonner";
import { createNewResourceType } from "../../services";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepResourceTypeProps {
  onComplete: () => void;
}

const RESOURCE_TYPE_OPTIONS: ComboBoxOption[] = [
  { value: "Fixed", label: "Fixed" },
  { value: "Mobile", label: "Mobile" },
];

export function StepResourceType({ onComplete }: StepResourceTypeProps) {
  const { completeStep } = useGuidedSetupStore();

  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<string | null>(null);
  const [description, setDescription] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [createdTypes, setCreatedTypes] = React.useState<{ name: string; type: string }[]>([]);

  const isFormValid = !!(name.trim() && type);

  const handleSubmit = async () => {
    if (!isFormValid) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      const payload = {
        name: name.trim(),
        resource_type: type!,
        description: description.trim() || null,
      };

      const response = await createNewResourceType(payload, token);

      if (response.status === false) {
        throw new Error(response.error?.detail || "Failed to create resource type");
      }

      setCreatedTypes((prev) => [...prev, { name: name.trim(), type: type! }]);
      toast.success(`Resource type "${name.trim()}" created successfully`);
      setName("");
      setType(null);
      setDescription("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkComplete = () => {
    if (createdTypes.length === 0) {
      toast.error("Please create at least one resource type before continuing");
      return;
    }
    completeStep(4, { createdTypes });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="tip" title="What are Resource Types?">
        Resources are <strong>places where your inventory lives</strong>. They come in two flavors:
      </InfoCallout>

      {/* Visual cards explaining Fixed vs Mobile */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-4 space-y-2 transition-all hover:shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Warehouse className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-sm font-semibold">Fixed</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Permanent storage locations like warehouses, storage rooms, or office buildings.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["Warehouse", "Storage Room", "Office"].map((ex) => (
              <span key={ex} className="rounded-full bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 text-[10px] font-medium text-blue-700 dark:text-blue-300">{ex}</span>
            ))}
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-2 transition-all hover:shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
              <Truck className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            </div>
            <span className="text-sm font-semibold">Mobile</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Moving storage like field vehicles — vans, trucks, or cars used by field agents.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["Van", "Truck", "Car", "Field Kit"].map((ex) => (
              <span key={ex} className="rounded-full bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 text-[10px] font-medium text-orange-700 dark:text-orange-300">{ex}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Form */}
      <StepCard
        title="Create a Resource Type"
        description="Define a resource type with a name and whether it's Fixed or Mobile."
        icon={Settings}
        stepNumber={4}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Resource Name <span className="text-destructive">*</span></Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Warehouse"
                maxLength={50}
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label>Resource Type <span className="text-destructive">*</span></Label>
              <ComboBox
                options={RESOURCE_TYPE_OPTIONS}
                value={type}
                onChange={setType}
                placeholder="Select Fixed or Mobile"
                disabled={isSubmitting}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              maxLength={200}
              disabled={isSubmitting}
              className="resize-none"
              rows={2}
            />
          </div>
          <Button onClick={handleSubmit} disabled={!isFormValid || isSubmitting} size="sm" className="gap-2">
            {isSubmitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</>
            ) : (
              <><Plus className="h-4 w-4" /> Create Resource Type</>
            )}
          </Button>
        </div>
      </StepCard>

      {/* Created */}
      {createdTypes.length > 0 && (
        <div className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
              Created {createdTypes.length} resource type{createdTypes.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {createdTypes.map((t) => (
              <span key={t.name} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-3 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                {t.type === "Fixed" ? <Warehouse className="h-3 w-3" /> : <Truck className="h-3 w-3" />}
                {t.name} ({t.type})
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleMarkComplete} disabled={createdTypes.length === 0} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {createdTypes.length > 0 ? "Continue to next step" : "Create a type to continue"}
        </Button>
      </div>
    </div>
  );
}
