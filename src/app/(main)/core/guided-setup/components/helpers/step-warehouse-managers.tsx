"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2, Plus, CheckCircle2, Building2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { getWarehouseLocation, getManager, createWarehouseMapping, getAssignedWarehousesByManager } from "../../services";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";
import { authUtils } from "@/lib/auth-utils";

interface StepWarehouseManagersProps {
  onComplete: () => void;
}

export function StepWarehouseManagers({ onComplete }: StepWarehouseManagersProps) {
  const { completeStep } = useGuidedSetupStore();

  const [agent, setAgent] = React.useState<string | null>(null);
  const [warehouse, setWarehouse] = React.useState<string | null>(null);
  const [managers, setManagers] = React.useState<any[]>([]);
  const [allWarehouses, setAllWarehouses] = React.useState<any[]>([]);
  const [filteredWarehouses, setFilteredWarehouses] = React.useState<any[]>([]);
  const [loadingManagers, setLoadingManagers] = React.useState(false);
  const [loadingWarehouses, setLoadingWarehouses] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [createdMappings, setCreatedMappings] = React.useState<string[]>([]);

  React.useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoadingManagers(true);
    getManager(token)
      .then((res: any) => {
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.[0]) ? res.data[0] : [];
        setManagers(list);
      })
      .catch(() => toast.error("Failed to load managers"))
      .finally(() => setLoadingManagers(false));

    setLoadingWarehouses(true);
    getWarehouseLocation(token)
      .then((res: any) => {
        const data = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.[0]) ? res.data[0] : [];
        setAllWarehouses(data);
        setFilteredWarehouses(data);
      })
      .catch(() => toast.error("Failed to load warehouses"))
      .finally(() => setLoadingWarehouses(false));
  }, []);

  // Filter warehouses when manager changes
  React.useEffect(() => {
    setWarehouse(null);
    if (!agent) {
      setFilteredWarehouses(allWarehouses);
      return;
    }

    async function loadAssigned() {
      try {
        const token = authUtils.getToken() || "";
        const res = await getAssignedWarehousesByManager(Number(agent), token);
        const assignedIds: number[] = (res?.data ?? []).map(Number);
        setFilteredWarehouses(allWarehouses.filter((w: any) => !assignedIds.includes(Number(w.id))));
      } catch {
        setFilteredWarehouses(allWarehouses);
      }
    }
    loadAssigned();
  }, [agent, allWarehouses]);

  const managerOptions: ComboBoxOption[] = React.useMemo(
    () => managers.map((a: any) => ({ value: String(a.warehouse_manager_id), label: a.user__full_name })),
    [managers]
  );
  const warehouseOptions: ComboBoxOption[] = React.useMemo(
    () => filteredWarehouses.map((w: any) => ({ value: String(w.id), label: w.name })),
    [filteredWarehouses]
  );

  const isFormValid = !!(agent && warehouse);
  const shouldShowWarehouse = !agent || (agent && filteredWarehouses.length > 0);

  const handleSubmit = async () => {
    if (!isFormValid) { toast.error("Please select both a manager and warehouse"); return; }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      const response = await createWarehouseMapping(
        { warehouse_manager_id: Number(agent), warehouse_id: [Number(warehouse)], is_active: true },
        token
      );

      if (response.status === false) {
        throw new Error(response.error?.detail || "Failed to assign warehouse manager");
      }

      const managerName = managers.find((m: any) => String(m.warehouse_manager_id) === agent)?.user__full_name || "Manager";
      const whName = filteredWarehouses.find((w: any) => String(w.id) === warehouse)?.name || "Warehouse";
      setCreatedMappings((prev) => [...prev, `${managerName} → ${whName}`]);
      toast.success(`Manager assigned to ${whName}`);
      setAgent(null);
      setWarehouse(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkComplete = () => {
    completeStep(7, { createdMappings });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="tip" title="Warehouse Manager Responsibility">
        Warehouse managers are responsible for <strong>stock accuracy</strong> within their
        assigned warehouses. They manage incoming and outgoing inventory.
      </InfoCallout>

      {/* Visual mapping */}
      <div className="flex items-center justify-center gap-4 rounded-xl border bg-card p-6">
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
            <Building2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <p className="text-xs font-medium">Manager</p>
        </div>
        <ArrowRight className="h-5 w-5 text-muted-foreground" />
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
            <svg className="h-6 w-6 text-blue-600 dark:text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21V8l9-5 9 5v13" /><path d="M13 13h4v8H7v-8h4" /><path d="M13 13v8" /><path d="M11 13v8" />
            </svg>
          </div>
          <p className="text-xs font-medium">Warehouse</p>
        </div>
      </div>

      <StepCard
        title="Assign a Warehouse Manager"
        description="Select a manager and assign them to a fixed resource (warehouse)."
        icon={Building2}
        stepNumber={7}
        badge="Optional"
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Warehouse Manager <span className="text-destructive">*</span></Label>
              <ComboBox
                options={managerOptions}
                value={agent}
                onChange={(val) => setAgent(val)}
                placeholder={loadingManagers ? "Loading..." : "Select manager"}
                disabled={isSubmitting || loadingManagers}
              />
              {agent && filteredWarehouses.length === 0 && (
                <p className="text-xs text-destructive">No warehouses available for this manager.</p>
              )}
            </div>
            {shouldShowWarehouse && (
              <div className="space-y-2">
                <Label>Warehouse <span className="text-destructive">*</span></Label>
                <ComboBox
                  options={warehouseOptions}
                  value={warehouse}
                  onChange={setWarehouse}
                  placeholder={loadingWarehouses ? "Loading..." : "Select warehouse"}
                  disabled={isSubmitting || loadingWarehouses}
                />
              </div>
            )}
          </div>
          <Button onClick={handleSubmit} disabled={!isFormValid || isSubmitting} size="sm" className="gap-2">
            {isSubmitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Assigning...</>
            ) : (
              <><Plus className="h-4 w-4" /> Assign Manager</>
            )}
          </Button>
        </div>
      </StepCard>

      {createdMappings.length > 0 && (
        <div className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
              {createdMappings.length} assignment{createdMappings.length !== 1 ? "s" : ""} created
            </p>
          </div>
          <div className="space-y-1">
            {createdMappings.map((m) => (
              <p key={m} className="text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3" /> {m}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleMarkComplete} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {createdMappings.length > 0 ? "Continue to next step" : "Skip or continue"}
        </Button>
      </div>
    </div>
  );
}
