"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2, Plus, CheckCircle2, Package } from "lucide-react";
import { toast } from "sonner";
import {
  getInvAssetTypesForInventory,
  getAllLocationsOptimised,
  getRequestorLocationList,
  getProductCatalogByInvType,
  createInventory,
} from "../../services";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepInventoryItemProps {
  onComplete: () => void;
}

export function StepInventoryItem({ onComplete }: StepInventoryItemProps) {
  const { completeStep } = useGuidedSetupStore();

  // Form fields
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [serialNo, setSerialNo] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [selectedInvType, setSelectedInvType] = React.useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = React.useState<string | null>(null);
  const [model, setModel] = React.useState("");
  const [make, setMake] = React.useState("");
  const [purchaseCost, setPurchaseCost] = React.useState("");
  const [manufacturer, setManufacturer] = React.useState("");
  const [quantity, setQuantity] = React.useState("1");
  const [assignDeploy, setAssignDeploy] = React.useState(false);
  const [selectedLocation, setSelectedLocation] = React.useState<string | null>(null);

  // Data
  const [invTypes, setInvTypes] = React.useState<any[]>([]);
  const [products, setProducts] = React.useState<any[]>([]);
  const [allLocations, setAllLocations] = React.useState<any[]>([]);
  const [requestorLocations, setRequestorLocations] = React.useState<any[]>([]);

  // Loading
  const [loadingTypes, setLoadingTypes] = React.useState(false);
  const [loadingProducts, setLoadingProducts] = React.useState(false);
  const [loadingLocations, setLoadingLocations] = React.useState(false);
  const [loadingReqLocs, setLoadingReqLocs] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [createdItems, setCreatedItems] = React.useState<string[]>([]);

  // Derived
  const selectedInvTypeName = React.useMemo(() => {
    if (!selectedInvType) return null;
    return invTypes.find((t: any) => String(t.id) === selectedInvType)?.name || null;
  }, [selectedInvType, invTypes]);

  const isConsumable = selectedInvTypeName === "Consumable";

  // Combo options
  const invTypeOptions: ComboBoxOption[] = React.useMemo(
    () => invTypes.map((t: any) => ({ value: String(t.id), label: t.name })),
    [invTypes]
  );
  const productOptions: ComboBoxOption[] = React.useMemo(
    () => products.map((p: any) => ({ value: String(p.id), label: p.product_name })),
    [products]
  );
  const locationOptions: ComboBoxOption[] = React.useMemo(
    () => allLocations.map((l: any) => ({ value: String(l.id), label: l.name })),
    [allLocations]
  );
  const reqLocationOptions: ComboBoxOption[] = React.useMemo(
    () => requestorLocations.map((r: any) => ({ value: String(r.user_id), label: `${r.user__full_name} - ${r.location__name}` })),
    [requestorLocations]
  );

  // Load types + locations on mount
  React.useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoadingTypes(true);
    getInvAssetTypesForInventory(token)
      .then((res: any) => { if (res.status && res.data?.[0]) setInvTypes(res.data[0]); })
      .catch(() => toast.error("Failed to load inventory types"))
      .finally(() => setLoadingTypes(false));

    setLoadingLocations(true);
    getAllLocationsOptimised(token)
      .then((res: any) => { if (res.status && res.data?.[0]) setAllLocations(res.data[0]); })
      .catch(() => toast.error("Failed to load locations"))
      .finally(() => setLoadingLocations(false));

    setLoadingReqLocs(true);
    getRequestorLocationList(token)
      .then((res: any) => { if (res.status && res.data?.[0]?.result) setRequestorLocations(res.data[0].result); })
      .catch(() => toast.error("Failed to load requestor locations"))
      .finally(() => setLoadingReqLocs(false));
  }, []);

  // Load products when inv type changes
  React.useEffect(() => {
    if (!selectedInvType) { setProducts([]); setSelectedProduct(null); return; }
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoadingProducts(true);
    setSelectedProduct(null);
    getProductCatalogByInvType(token, Number(selectedInvType))
      .then((res: any) => { if (res.status && res.data?.[0]) setProducts(res.data[0]); })
      .catch(() => toast.error("Failed to load products"))
      .finally(() => setLoadingProducts(false));
  }, [selectedInvType]);

  // Reset location on toggle
  React.useEffect(() => { setSelectedLocation(null); }, [assignDeploy]);

  const isFormValid = !!(
    name.trim() && code.trim() && serialNo.trim() &&
    selectedInvType && selectedProduct && selectedLocation &&
    (!isConsumable || (quantity && Number(quantity) >= 1))
  );

  const resetForm = () => {
    setName(""); setCode(""); setSerialNo(""); setDescription("");
    setSelectedInvType(null); setSelectedProduct(null); setModel("");
    setMake(""); setPurchaseCost(""); setManufacturer(""); setQuantity("1");
    setAssignDeploy(false); setSelectedLocation(null); setProducts([]);
  };

  const handleSubmit = async () => {
    if (!isFormValid) { toast.error("Please fill in all required fields"); return; }

    const token = localStorage.getItem("token");
    if (!token) { toast.error("Authentication token not found"); return; }

    setIsSubmitting(true);
    try {
      const payload: any = {
        name: name.trim(),
        asset_code: code.trim(),
        serial_no: serialNo.trim(),
        invasset_type: Number(selectedInvType),
        gd_product_catalog_id: Number(selectedProduct),
      };
      if (description.trim()) payload.description = description.trim();
      if (model.trim()) payload.model = model.trim();
      if (make.trim()) payload.make = make.trim();
      if (manufacturer.trim()) payload.manufacturer = manufacturer.trim();
      if (purchaseCost && Number(purchaseCost) > 0) payload.purchase_cost = Number(purchaseCost);
      payload.asset_quantity = isConsumable ? Number(quantity) : "";

      if (assignDeploy) {
        payload.checked_out_to = Number(selectedLocation);
      } else {
        payload.location_id = Number(selectedLocation);
      }

      const response = await createInventory(token, payload);

      if (response.status) {
        setCreatedItems((prev) => [...prev, `${name.trim()} (${code.trim()})`]);
        toast.success(`Inventory item "${name.trim()}" created successfully`);
        resetForm();
      } else {
        throw new Error(
          typeof response.error === "object"
            ? (response.error as any)?.message || "Failed to create inventory"
            : "Failed to create inventory"
        );
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkComplete = () => {
    if (createdItems.length === 0) {
      toast.error("Please create at least one inventory item before continuing");
      return;
    }
    completeStep(3, { createdItems });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="info" title="Product vs Inventory — What's the difference?">
        <div className="mt-2">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left py-1.5 pr-4 font-semibold">Concept</th>
                <th className="text-left py-1.5 font-semibold">Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-1.5 pr-4 font-medium">Product</td>
                <td className="py-1.5">A model or template (e.g., Dell Latitude 5520)</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4 font-medium">Inventory</td>
                <td className="py-1.5">A physical unit with a unique serial number</td>
              </tr>
            </tbody>
          </table>
        </div>
      </InfoCallout>

      <InfoCallout variant="help">
        Each row in inventory represents a <strong>real physical item</strong> in your asset management ecosystem.     
        We suggest giving it a unique code and serial number for tracking.
      </InfoCallout>

      <StepCard
        title="Add an Inventory Item"
        description="Register a physical asset with its details. All fields marked with * are required."
        icon={Package}
        stepNumber={3}
      >
        <div className="space-y-4">
          {/* Row 1: Name + Code */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Name <span className="text-destructive">*</span></Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Inventory name" maxLength={200} disabled={isSubmitting} />
            </div>
            <div className="space-y-2">
              <Label>Code <span className="text-destructive">*</span></Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Asset code (e.g., EL-001)" maxLength={200} disabled={isSubmitting} />
            </div>
          </div>

          {/* Row 2: Serial + Description */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Serial Number <span className="text-destructive">*</span></Label>
              <Input value={serialNo} onChange={(e) => setSerialNo(e.target.value)} placeholder="Serial number" disabled={isSubmitting} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" disabled={isSubmitting} />
            </div>
          </div>

          {/* Row 3: Type + Product */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Inventory Type <span className="text-destructive">*</span></Label>
              <ComboBox
                options={invTypeOptions}
                value={selectedInvType}
                onChange={setSelectedInvType}
                placeholder={loadingTypes ? "Loading..." : "Select type"}
                disabled={isSubmitting || loadingTypes}
              />
            </div>
            {selectedInvType && (
              <div className="space-y-2">
                <Label>Product <span className="text-destructive">*</span></Label>
                <ComboBox
                  options={productOptions}
                  value={selectedProduct}
                  onChange={setSelectedProduct}
                  placeholder={loadingProducts ? "Loading..." : "Select product"}
                  disabled={isSubmitting || loadingProducts}
                />
              </div>
            )}
          </div>

          {/* Consumable Quantity */}
          {isConsumable && (
            <div className="w-1/2">
              <div className="space-y-2">
                <Label>Quantity <span className="text-destructive">*</span></Label>
                <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Quantity" disabled={isSubmitting} />
              </div>
            </div>
          )}

          {/* Row 4: Model + Make */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Model</Label>
              <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Model (optional)" disabled={isSubmitting} />
            </div>
            <div className="space-y-2">
              <Label>Make</Label>
              <Input value={make} onChange={(e) => setMake(e.target.value)} placeholder="Make (optional)" disabled={isSubmitting} />
            </div>
          </div>

          {/* Row 5: Cost + Manufacturer */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Purchase Cost</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                <Input type="number" min={0} value={purchaseCost} onChange={(e) => setPurchaseCost(e.target.value)} placeholder="0.00" className="pl-7" disabled={isSubmitting} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Manufacturer</Label>
              <Input value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} placeholder="Manufacturer (optional)" disabled={isSubmitting} />
            </div>
          </div>

          {/* Deploy Switch */}
          <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center gap-3">
              <Label htmlFor="deploy-toggle" className="cursor-pointer">
                Deploy this inventory to a requestor&apos;s location?
              </Label>
              <Switch id="deploy-toggle" checked={assignDeploy} onCheckedChange={setAssignDeploy} disabled={isSubmitting} />
            </div>
            <div className="space-y-2">
              <Label>
                {assignDeploy ? "Requestor's Location" : "Initial Inventory Location"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              {assignDeploy ? (
                <ComboBox
                  options={reqLocationOptions}
                  value={selectedLocation}
                  onChange={setSelectedLocation}
                  placeholder={loadingReqLocs ? "Loading..." : "Select requestor location"}
                  disabled={isSubmitting || loadingReqLocs}
                />
              ) : (
                <ComboBox
                  options={locationOptions}
                  value={selectedLocation}
                  onChange={setSelectedLocation}
                  placeholder={loadingLocations ? "Loading..." : "Select initial location"}
                  disabled={isSubmitting || loadingLocations}
                />
              )}
            </div>
          </div>

          <Button onClick={handleSubmit} disabled={!isFormValid || isSubmitting} size="sm" className="gap-2">
            {isSubmitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</>
            ) : (
              <><Plus className="h-4 w-4" /> Add Inventory Item</>
            )}
          </Button>
        </div>
      </StepCard>

      {/* Created Items */}
      {createdItems.length > 0 && (
        <div className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
              Created {createdItems.length} item{createdItems.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {createdItems.map((item) => (
              <span key={item} className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-3 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleMarkComplete} disabled={createdItems.length === 0} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {createdItems.length > 0 ? `Continue with ${createdItems.length} item${createdItems.length !== 1 ? "s" : ""}` : "Create an item to continue"}
        </Button>
      </div>
    </div>
  );
}
