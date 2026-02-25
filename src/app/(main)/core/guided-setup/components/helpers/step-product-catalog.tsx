"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2, Plus, CheckCircle2, FileText } from "lucide-react";
import { toast } from "sonner";
import { getAllInvAssetTypes, mutateProductCatalog } from "../../services";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepProductCatalogProps {
  onComplete: () => void;
}

export function StepProductCatalog({ onComplete }: StepProductCatalogProps) {
  const { completeStep } = useGuidedSetupStore();

  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [selectedInvTypeId, setSelectedInvTypeId] = React.useState<string | null>(null);
  const [invAssetTypes, setInvAssetTypes] = React.useState<any[]>([]);
  const [loadingTypes, setLoadingTypes] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [createdProducts, setCreatedProducts] = React.useState<string[]>([]);

  // Fetch inventory types on mount
  React.useEffect(() => {
    const fetchTypes = async () => {
      setLoadingTypes(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await getAllInvAssetTypes(token);
        if (res.status && res.data?.[0]) {
          setInvAssetTypes(res.data[0]);
        }
      } catch (err) {
        toast.error("Failed to load inventory types");
      } finally {
        setLoadingTypes(false);
      }
    };
    fetchTypes();
  }, []);

  const comboOptions: ComboBoxOption[] = React.useMemo(
    () => invAssetTypes.map((t: any) => ({ value: String(t.id), label: t.name })),
    [invAssetTypes]
  );

  const isFormValid = !!(name.trim() && selectedInvTypeId);

  const handleSubmit = async () => {
    if (!isFormValid) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      const response = await mutateProductCatalog(token, {
        operation_type: "create",
        product_name: name.trim(),
        product_description: description.trim(),
        product_inv_asset_type_id: Number(selectedInvTypeId),
      });

      if (!response.status) {
        throw new Error(response.error?.detail || response.error?.message || "Failed to create product");
      }

      setCreatedProducts((prev) => [...prev, name.trim()]);
      toast.success(`Product "${name.trim()}" created successfully`);
      setName("");
      setDescription("");
      setSelectedInvTypeId(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkComplete = () => {
    if (createdProducts.length === 0) {
      toast.error("Please create at least one product before continuing");
      return;
    }
    completeStep(2, { createdProducts });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="tip" title="What is a Product?">
        A <strong>Product</strong> is a specific model within an inventory type. For example,
        if your type is <em>Electronics</em>, products could be <em>Dell Latitude 5520</em>,{" "}
        <em>MacBook Pro 14&quot;</em>, or <em>Cisco Router 2901</em>. Products help you
        categorize individual inventory items.
      </InfoCallout>

      <InfoCallout variant="info" title="Naming Convention">
        We recommend using the format: <strong>Brand + Model + Variant</strong>. Example:{" "}
        <em>&quot;Dell Latitude 5520 - i7 16GB&quot;</em>
      </InfoCallout>

      {/* Form Card */}
      <StepCard
        title="Create a Product"
        description="Define a product model and link it to an inventory type. You can create multiple products."
        icon={FileText}
        stepNumber={2}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>
                Product Name <span className="text-destructive">*</span>
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dell Latitude 5520"
                maxLength={200}
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label>
                Inventory Type <span className="text-destructive">*</span>
              </Label>
              <ComboBox
                options={comboOptions}
                value={selectedInvTypeId}
                onChange={setSelectedInvTypeId}
                placeholder={loadingTypes ? "Loading types..." : "Select inventory type"}
                disabled={isSubmitting || loadingTypes}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional product description"
              maxLength={1000}
              disabled={isSubmitting}
              className="resize-none"
              rows={2}
            />
          </div>

          <Button onClick={handleSubmit} disabled={!isFormValid || isSubmitting} size="sm" className="gap-2">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Create Product
              </>
            )}
          </Button>
        </div>
      </StepCard>

      {/* Created Products */}
      {createdProducts.length > 0 && (
        <div className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
              Created {createdProducts.length} product{createdProducts.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {createdProducts.map((p) => (
              <span key={p} className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-3 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleMarkComplete} disabled={createdProducts.length === 0} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {createdProducts.length > 0
            ? `Continue with ${createdProducts.length} product${createdProducts.length !== 1 ? "s" : ""}`
            : "Create a product to continue"}
        </Button>
      </div>
    </div>
  );
}
