"use client";

import * as React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
    getAllInvAssetTypes,
    getAllLocationsOptimised,
    getRequestorLocationList,
    getProductCatalogByInvType,
    createInventory,
    updateInventory,
} from "../../services/index";
import type {
    InvAssetType,
    OptimisedLocation,
    RequestorLocation,
    ProductCatalogByType,
    CreateInventoryPayload,
    UpdateInventoryPayload,
    InventoryItem,
} from "../../types/inventory";

// ============================================================================
// PROPS
// ============================================================================

interface AddInventoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
    /** Pre-loaded inventory types from page load (avoids duplicate API call) */
    preloadedInvTypes?: InvAssetType[];
    /** Pre-loaded requestor locations from page load */
    preloadedRequestorLocations?: RequestorLocation[];
    /** When provided, the dialog opens in Edit mode */
    editItem?: InventoryItem | null;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function AddInventoryDialog({
    open,
    onOpenChange,
    onSuccess,
    preloadedInvTypes,
    preloadedRequestorLocations,
    editItem,
}: AddInventoryDialogProps) {
    // ========================================================================
    // MODE DETECTION
    // ========================================================================

    const isEditMode = !!editItem;
    // For non-Idle asset status, inv type and product combo boxes are disabled
    const isEditStatusRestricted = isEditMode && editItem.asset_status !== "Idle";
    // Min quantity in edit mode is the original quantity
    const originalQuantity = isEditMode ? editItem.asset_quantity : 1;

    // ========================================================================
    // FORM FIELDS STATE
    // ========================================================================

    const [name, setName] = React.useState("");
    const [code, setCode] = React.useState("");
    const [serialNo, setSerialNo] = React.useState("");
    const [description, setDescription] = React.useState("");
    const [selectedInvType, setSelectedInvType] = React.useState<string | null>(null);
    const [model, setModel] = React.useState("");
    const [make, setMake] = React.useState("");
    const [purchaseCost, setPurchaseCost] = React.useState("");
    const [manufacturer, setManufacturer] = React.useState("");
    const [quantity, setQuantity] = React.useState("1");
    const [assignDeploy, setAssignDeploy] = React.useState(false);
    const [selectedLocation, setSelectedLocation] = React.useState<string | null>(null);
    const [selectedProduct, setSelectedProduct] = React.useState<string | null>(null);

    // ========================================================================
    // OPTIONS DATA STATE
    // ========================================================================

    const [invTypes, setInvTypes] = React.useState<InvAssetType[]>(preloadedInvTypes || []);
    const [allLocations, setAllLocations] = React.useState<OptimisedLocation[]>([]);
    const [requestorLocations, setRequestorLocations] = React.useState<RequestorLocation[]>(
        preloadedRequestorLocations || []
    );
    const [products, setProducts] = React.useState<ProductCatalogByType[]>([]);

    // ========================================================================
    // LOADING STATES
    // ========================================================================

    const [loadingInvTypes, setLoadingInvTypes] = React.useState(false);
    const [loadingLocations, setLoadingLocations] = React.useState(false);
    const [loadingReqLocations, setLoadingReqLocations] = React.useState(false);
    const [loadingProducts, setLoadingProducts] = React.useState(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    // ========================================================================
    // DERIVED STATE
    // ========================================================================

    const selectedInvTypeName = React.useMemo(() => {
        if (!selectedInvType) return null;
        const found = invTypes.find((t) => String(t.id) === selectedInvType);
        return found?.name || null;
    }, [selectedInvType, invTypes]);

    const isConsumable = selectedInvTypeName === "Consumable";
    const showProductCombo = !!selectedInvType;

    // ========================================================================
    // COMBO BOX OPTIONS
    // ========================================================================

    const invTypeOptions: ComboBoxOption[] = React.useMemo(
        () => invTypes.map((t) => ({ value: String(t.id), label: t.name })),
        [invTypes]
    );

    const locationOptions: ComboBoxOption[] = React.useMemo(
        () => allLocations.map((l) => ({ value: String(l.id), label: l.name })),
        [allLocations]
    );

    const requestorLocationOptions: ComboBoxOption[] = React.useMemo(
        () =>
            requestorLocations.map((r) => ({
                value: String(r.user_id),
                label: `${r.user__full_name} - ${r.location__name}`,
            })),
        [requestorLocations]
    );

    const productOptions: ComboBoxOption[] = React.useMemo(
        () => products.map((p) => ({ value: String(p.id), label: p.product_name })),
        [products]
    );

    // ========================================================================
    // LIFECYCLE: LOAD DATA WHEN DIALOG OPENS
    // ========================================================================

    React.useEffect(() => {
        if (!open) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        // --- Populate form fields in Edit mode ---
        if (isEditMode && editItem) {
            setName(editItem.name || "");
            setCode(editItem.asset_code || "");
            setSerialNo(editItem.serial_no || "");
            setDescription(editItem.description || "");
            setModel(editItem.model || "");
            setMake(editItem.make || "");
            setPurchaseCost(editItem.purchase_cost != null ? String(editItem.purchase_cost) : "");
            setManufacturer(editItem.manufacturer || "");
            setQuantity(String(editItem.asset_quantity) || "1");
            // Setting inv type will trigger product load effect which auto-selects product
            if (editItem.inv_asset_type?.[0]?.id) {
                setSelectedInvType(String(editItem.inv_asset_type[0].id));
            }
        }

        // Load inventory types if not preloaded
        if (!preloadedInvTypes || preloadedInvTypes.length === 0) {
            setLoadingInvTypes(true);
            getAllInvAssetTypes(token)
                .then((res) => {
                    if (res.status && res.data?.[0]) setInvTypes(res.data[0]);
                })
                .catch(() => toast.error("Failed to load inventory types"))
                .finally(() => setLoadingInvTypes(false));
        } else {
            setInvTypes(preloadedInvTypes);
        }

        // Load all locations (for initial inventory location)
        setLoadingLocations(true);
        getAllLocationsOptimised(token)
            .then((res) => {
                if (res.status && res.data?.[0]) setAllLocations(res.data[0]);
            })
            .catch(() => toast.error("Failed to load locations"))
            .finally(() => setLoadingLocations(false));

        // Load requestor locations if not preloaded
        if (!preloadedRequestorLocations || preloadedRequestorLocations.length === 0) {
            setLoadingReqLocations(true);
            getRequestorLocationList(token)
                .then((res) => {
                    if (res.status && res.data?.[0]?.result) {
                        setRequestorLocations(res.data[0].result);
                    }
                })
                .catch(() => toast.error("Failed to load requestor locations"))
                .finally(() => setLoadingReqLocations(false));
        } else {
            setRequestorLocations(preloadedRequestorLocations);
        }
    }, [open, isEditMode, editItem, preloadedInvTypes, preloadedRequestorLocations]);

    // ========================================================================
    // LOAD PRODUCTS WHEN INVENTORY TYPE CHANGES
    // ========================================================================

    React.useEffect(() => {
        if (!selectedInvType) {
            setProducts([]);
            setSelectedProduct(null);
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) return;

        setLoadingProducts(true);
        // Always clear the current product selection when the type changes
        setSelectedProduct(null);
        setProducts([]);

        getProductCatalogByInvType(token, Number(selectedInvType))
            .then((res) => {
                if (res.status && res.data?.[0]) {
                    setProducts(res.data[0]);
                    // Auto-select product ONLY when the type still matches the original editItem type
                    const originalTypeId = editItem?.inv_asset_type?.[0]?.id;
                    const isOriginalType = isEditMode && String(originalTypeId) === selectedInvType;
                    if (isOriginalType && editItem?.product_catalog_details?.id) {
                        setSelectedProduct(String(editItem.product_catalog_details.id));
                    }
                }
            })
            .catch(() => toast.error("Failed to load products"))
            .finally(() => setLoadingProducts(false));
    }, [selectedInvType, isEditMode, editItem]);

    // ========================================================================
    // RESET LOCATION WHEN SWITCH TOGGLES (add mode only)
    // ========================================================================

    React.useEffect(() => {
        if (!isEditMode) setSelectedLocation(null);
    }, [assignDeploy, isEditMode]);

    // ========================================================================
    // RESET FORM
    // ========================================================================

    const resetForm = () => {
        setName("");
        setCode("");
        setSerialNo("");
        setDescription("");
        setSelectedInvType(null);
        setModel("");
        setMake("");
        setPurchaseCost("");
        setManufacturer("");
        setQuantity("1");
        setAssignDeploy(false);
        setSelectedLocation(null);
        setSelectedProduct(null);
        setProducts([]);
    };

    // ========================================================================
    // FORM VALIDATION
    // ========================================================================

    // True when the quantity input is blank OR below the pre-populated minimum (edit + consumable only)
    const isQuantityBelowMin =
        isEditMode && isConsumable && (quantity === "" || Number(quantity) < Number(originalQuantity));

    const isFormValid = React.useMemo(() => {
        if (!name.trim()) return false;
        if (!code.trim()) return false;
        if (!serialNo.trim()) return false;
        if (!selectedInvType) return false;
        if (!selectedProduct) return false;
        // Location required only in add mode
        if (!isEditMode && !selectedLocation) return false;
        if (isConsumable && (!quantity || Number(quantity) < 1)) return false;
        // In edit mode, block if quantity is below the original value
        if (isEditMode && isConsumable && (quantity === "" || Number(quantity) < Number(originalQuantity)))
            return false;
        return true;
    }, [name, code, serialNo, selectedInvType, selectedProduct, selectedLocation, isConsumable, quantity, isEditMode, originalQuantity]);

    // ========================================================================
    // CREATE HANDLER
    // ========================================================================

    const handleCreate = async () => {
        if (!isFormValid) {
            toast.error("Please fill in all required fields");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) { toast.error("Authentication token not found"); return; }

        setIsSubmitting(true);
        try {
            const loadingToastId = toast.loading("Creating inventory...");

            const payload: CreateInventoryPayload = {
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
            toast.dismiss(loadingToastId);

            if (response.status) {
                toast.success("Inventory created successfully");
                resetForm();
                onOpenChange(false);
                onSuccess?.();
            } else {
                toast.error(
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

    // ========================================================================
    // UPDATE HANDLER
    // ========================================================================

    const handleUpdate = async () => {
        if (!isFormValid || !editItem) {
            toast.error("Please fill in all required fields");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) { toast.error("Authentication token not found"); return; }

        setIsSubmitting(true);
        try {
            const loadingToastId = toast.loading("Updating inventory...");

            const payload: UpdateInventoryPayload = {
                id: editItem.id,
                name: name.trim(),
                asset_code: code.trim(),
                serial_no: serialNo.trim(),
                invasset_type: Number(selectedInvType),
                gd_product_catalog_id: Number(selectedProduct),
                description: description.trim() || null,
                model: model.trim() || null,
                make: make.trim() || null,
                manufacturer: manufacturer.trim() || null,
                purchase_cost: purchaseCost && Number(purchaseCost) > 0 ? Number(purchaseCost) : null,
                tag: editItem.tag ?? null,
            };

            // Send the incremental delta (new − original) so the backend adds it to existing stock
            if (isConsumable) payload.asset_quantity = Number(quantity) - Number(originalQuantity);

            const response = await updateInventory(token, editItem.id, payload);
            toast.dismiss(loadingToastId);

            if (response.status) {
                toast.success("Inventory updated successfully");
                resetForm();
                onOpenChange(false);
                onSuccess?.();
            } else {
                toast.error(
                    typeof response.error === "object"
                        ? (response.error as any)?.message || "Failed to update inventory"
                        : "Failed to update inventory"
                );
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
        } finally {
            setIsSubmitting(false);
        }
    };

    // ========================================================================
    // CLOSE HANDLER
    // ========================================================================

    const handleClose = (isOpen: boolean) => {
        if (!isSubmitting) {
            if (!isOpen) resetForm();
            onOpenChange(isOpen);
        }
    };

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{isEditMode ? "Edit Inventory" : "Add New Inventory"}</DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update the details of this inventory item. Some fields are restricted in edit mode."
                            : "Fill in the details below to create a new inventory item."}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-2">
                    {/* Row 1: Name + Code */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="inv-name">
                                Name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="inv-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Inventory name"
                                maxLength={200}
                                disabled={isSubmitting}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="inv-code">
                                Code <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="inv-code"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="Asset code"
                                maxLength={200}
                                disabled={isSubmitting || isEditMode}
                                className={isEditMode ? "cursor-not-allowed opacity-60" : ""}
                            />
                            {isEditMode && (
                                <p className="text-xs text-muted-foreground">Editing Code is restricted</p>
                            )}
                        </div>
                    </div>

                    {/* Row 2: Serial Number + Description */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="inv-serial">
                                Serial Number <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="inv-serial"
                                value={serialNo}
                                onChange={(e) => setSerialNo(e.target.value)}
                                placeholder="Serial number"
                                disabled={isSubmitting || isEditMode}
                                className={isEditMode ? "cursor-not-allowed opacity-60" : ""}
                            />
                            {isEditMode && (
                                <p className="text-xs text-muted-foreground">Editing Serial Number is restricted</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="inv-desc">Description</Label>
                            <Input
                                id="inv-desc"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Description (optional)"
                                disabled={isSubmitting}
                            />
                        </div>
                    </div>

                    {/* Row 3: Inventory Type + Product */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>
                                Inventory Type <span className="text-destructive">*</span>
                            </Label>
                            <ComboBox
                                options={invTypeOptions}
                                value={selectedInvType}
                                onChange={setSelectedInvType}
                                placeholder="Select inventory type"
                                disabled={isSubmitting || loadingInvTypes || isEditStatusRestricted}
                                className={isEditStatusRestricted ? "cursor-not-allowed opacity-60" : ""}
                            />
                            {isEditStatusRestricted && (
                                <p className="text-xs text-muted-foreground">
                                    Editing Inventory Type is restricted for status &quot;{editItem?.asset_status}&quot;
                                </p>
                            )}
                        </div>
                        {showProductCombo && (
                            <div className="space-y-2">
                                <Label>
                                    Product <span className="text-destructive">*</span>
                                </Label>
                                <ComboBox
                                    options={productOptions}
                                    value={selectedProduct}
                                    onChange={setSelectedProduct}
                                    placeholder={loadingProducts ? "Loading products..." : "Select product"}
                                    disabled={isSubmitting || loadingProducts || isEditStatusRestricted}
                                    className={isEditStatusRestricted ? "cursor-not-allowed opacity-60" : ""}
                                />
                                {isEditStatusRestricted && (
                                    <p className="text-xs text-muted-foreground">
                                        Editing Product is restricted for status &quot;{editItem?.asset_status}&quot;
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Quantity (only for Consumable) */}
                    {isConsumable && (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="inv-qty">
                                    Quantity <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="inv-qty"
                                    type="number"
                                    min={1}
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    placeholder="Quantity"
                                    disabled={isSubmitting}
                                    className={isQuantityBelowMin ? "border-destructive focus-visible:ring-destructive" : ""}
                                />
                                {isEditMode && (
                                    <p
                                        className={`text-xs font-medium transition-colors duration-150 ${
                                            isQuantityBelowMin
                                                ? "text-destructive"
                                                : "text-muted-foreground"
                                        }`}
                                    >
                                        Minimum quantity allowed is{" "}
                                        <span className="font-semibold">{originalQuantity}</span>
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Row 4: Model + Make */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="inv-model">Model</Label>
                            <Input
                                id="inv-model"
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                                placeholder="Model (optional)"
                                disabled={isSubmitting}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="inv-make">Make</Label>
                            <Input
                                id="inv-make"
                                value={make}
                                onChange={(e) => setMake(e.target.value)}
                                placeholder="Make (optional)"
                                disabled={isSubmitting}
                            />
                        </div>
                    </div>

                    {/* Row 5: Purchase Cost + Manufacturer */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="inv-cost">Purchase Cost</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                                    $
                                </span>
                                <Input
                                    id="inv-cost"
                                    type="number"
                                    min={0}
                                    value={purchaseCost}
                                    onChange={(e) => setPurchaseCost(e.target.value)}
                                    placeholder="0.00"
                                    className="pl-7"
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="inv-manufacturer">Manufacturer</Label>
                            <Input
                                id="inv-manufacturer"
                                value={manufacturer}
                                onChange={(e) => setManufacturer(e.target.value)}
                                placeholder="Manufacturer (optional)"
                                disabled={isSubmitting}
                            />
                        </div>
                    </div>

                    {/* Switch: Assign / Deploy — disabled & read-only in edit mode */}
                    <div className="space-y-4">
                        <div className={`flex items-center gap-3 ${isEditMode ? "opacity-60" : ""}`}>
                            <Label
                                htmlFor="inv-assign-deploy"
                                className={isEditMode ? "cursor-not-allowed" : "cursor-pointer"}
                            >
                                Do you want to deploy this inventory to the requestor&apos;s location?
                            </Label>
                            <Switch
                                id="inv-assign-deploy"
                                checked={assignDeploy}
                                onCheckedChange={isEditMode ? undefined : setAssignDeploy}
                                disabled={isSubmitting || isEditMode}
                                className={isEditMode ? "cursor-not-allowed" : "cursor-pointer"}
                            />
                        </div>
                        {isEditMode && (
                            <p className="text-xs text-muted-foreground -mt-2">
                                Editing the deploy setting is restricted
                            </p>
                        )}

                        {/* Location */}
                        <div className="space-y-2">
                            <Label>
                                {assignDeploy ? "Requestor's Location" : "Initial Inventory Location"}{" "}
                                {!isEditMode && <span className="text-destructive">*</span>}
                            </Label>

                            {isEditMode ? (
                                // Read-only in edit mode — shows asset_location string
                                <div className="flex h-9 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm opacity-60 cursor-not-allowed items-center">
                                    {editItem?.asset_location || "—"}
                                </div>
                            ) : assignDeploy ? (
                                <ComboBox
                                    options={requestorLocationOptions}
                                    value={selectedLocation}
                                    onChange={setSelectedLocation}
                                    placeholder={loadingReqLocations ? "Loading requestor locations..." : "Select requestor location"}
                                    disabled={isSubmitting || loadingReqLocations}
                                />
                            ) : (
                                <ComboBox
                                    options={locationOptions}
                                    value={selectedLocation}
                                    onChange={setSelectedLocation}
                                    placeholder={loadingLocations ? "Loading locations..." : "Select initial location"}
                                    disabled={isSubmitting || loadingLocations}
                                />
                            )}

                            {isEditMode && (
                                <p className="text-xs text-muted-foreground">Editing Location is restricted</p>
                            )}
                        </div>
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:justify-between">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleClose(false)}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={isEditMode ? handleUpdate : handleCreate}
                        disabled={!isFormValid || isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                {isEditMode ? "Updating..." : "Creating..."}
                            </>
                        ) : isEditMode ? (
                            "Update Inventory"
                        ) : (
                            "Add New Inventory"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

