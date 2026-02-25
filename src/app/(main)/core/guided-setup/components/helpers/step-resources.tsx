"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2, Plus, CheckCircle2, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { getAllInvResourceType, getAllInvLocation, createNewResource } from "../../services";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepResourcesProps {
  onComplete: () => void;
}

export function StepResources({ onComplete }: StepResourcesProps) {
  const { completeStep } = useGuidedSetupStore();

  const [name, setName] = React.useState("");
  const [resourceId, setResourceId] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [type, setType] = React.useState<string | null>(null);
  const [location, setLocation] = React.useState<string | null>(null);

  const [resourceTypes, setResourceTypes] = React.useState<any[]>([]);
  const [locations, setLocations] = React.useState<any[]>([]);
  const [loadingTypes, setLoadingTypes] = React.useState(false);
  const [loadingLocations, setLoadingLocations] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [createdResources, setCreatedResources] = React.useState<string[]>([]);

  // Fetch resource types + locations on mount
  React.useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoadingTypes(true);
    getAllInvResourceType(token)
      .then((res: any) => {
        if (res.status && res.data?.[0]) setResourceTypes(res.data[0]);
        else if (res.data) setResourceTypes(res.data);
      })
      .catch(() => toast.error("Failed to load resource types"))
      .finally(() => setLoadingTypes(false));

    setLoadingLocations(true);
    getAllInvLocation(token)
      .then((res: any) => {
        if (res.status && res.data?.[0]) setLocations(res.data[0]);
        else if (res.data) setLocations(res.data);
      })
      .catch(() => toast.error("Failed to load locations"))
      .finally(() => setLoadingLocations(false));
  }, []);

  const typeOptions: ComboBoxOption[] = React.useMemo(
    () => resourceTypes.map((t: any) => ({ value: String(t.id), label: t.name })),
    [resourceTypes]
  );

  const locationOptions: ComboBoxOption[] = React.useMemo(
    () => locations.map((l: any) => ({ value: String(l.id), label: l.name })),
    [locations]
  );

  const isFormValid = !!(name.trim() && resourceId.trim() && type && location);

  const handleSubmit = async () => {
    if (!isFormValid) { toast.error("Please fill in all required fields"); return; }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      const payload = {
        name: name.trim(),
        resource_id: resourceId.trim(),
        description: description.trim() || null,
        invresource_type: Number(type),
        location_id: Number(location),
      };

      const response = await createNewResource(payload, token);

      if (response.status === false) {
        throw new Error(response.error?.detail || "Failed to create resource");
      }

      setCreatedResources((prev) => [...prev, name.trim()]);
      toast.success(`Resource "${name.trim()}" created successfully`);
      setName(""); setResourceId(""); setDescription(""); setType(null); setLocation(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkComplete = () => {
    if (createdResources.length === 0) {
      toast.error("Please create at least one resource before continuing");
      return;
    }
    completeStep(5, { createdResources });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="tip" title="What are Resources?">
        Resources are the <strong>actual storage locations</strong> where inventory physically resides.
        Examples: <em>&quot;Mumbai Warehouse&quot;</em>, <em>&quot;Field Van #3&quot;</em>, <em>&quot;NYC Storage Room A&quot;</em>.
      </InfoCallout>

      <InfoCallout variant="info">
        You can transfer assets between resources later from the <strong>Resource Inventory</strong> page.
      </InfoCallout>

      <StepCard
        title="Create a Resource"
        description="Set up a storage location by giving it a name, ID, type, and physical location."
        icon={Warehouse}
        stepNumber={5}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Resource Name <span className="text-destructive">*</span></Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mumbai Warehouse" maxLength={50} disabled={isSubmitting} />
            </div>
            <div className="space-y-2">
              <Label>Resource ID <span className="text-destructive">*</span></Label>
              <Input value={resourceId} onChange={(e) => setResourceId(e.target.value)} placeholder="e.g. WH-001" maxLength={50} disabled={isSubmitting} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Resource Type <span className="text-destructive">*</span></Label>
              <ComboBox
                options={typeOptions}
                value={type}
                onChange={setType}
                placeholder={loadingTypes ? "Loading..." : "Select type"}
                disabled={isSubmitting || loadingTypes}
              />
            </div>
            <div className="space-y-2">
              <Label>Location <span className="text-destructive">*</span></Label>
              <ComboBox
                options={locationOptions}
                value={location}
                onChange={setLocation}
                placeholder={loadingLocations ? "Loading..." : "Select location"}
                disabled={isSubmitting || loadingLocations}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Input value={description ?? ""} onChange={(e) => setDescription(e.target.value)} placeholder="Optional resource description" maxLength={100} disabled={isSubmitting} />
          </div>
          <Button onClick={handleSubmit} disabled={!isFormValid || isSubmitting} size="sm" className="gap-2">
            {isSubmitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</>
            ) : (
              <><Plus className="h-4 w-4" /> Create Resource</>
            )}
          </Button>
        </div>
      </StepCard>

      {createdResources.length > 0 && (
        <div className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
              Created {createdResources.length} resource{createdResources.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {createdResources.map((r) => (
              <span key={r} className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-3 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">{r}</span>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleMarkComplete} disabled={createdResources.length === 0} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {createdResources.length > 0 ? "Continue to next step" : "Create a resource to continue"}
        </Button>
      </div>
    </div>
  );
}
