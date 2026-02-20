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
} from "../../services/index";
import type {
    InvAssetType,
    OptimisedLocation,
    RequestorLocation,
    ProductCatalogByType,
    CreateInventoryPayload,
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
}: AddInventoryDialogProps) {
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

        // Load inventory types if not preloaded
        if (!preloadedInvTypes || preloadedInvTypes.length === 0) {
            setLoadingInvTypes(true);
            getAllInvAssetTypes(token)
                .then((res) => {
                    if (res.status && res.data?.[0]) {
                        setInvTypes(res.data[0]);
                    }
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
                if (res.status && res.data?.[0]) {
                    setAllLocations(res.data[0]);
                }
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
    }, [open, preloadedInvTypes, preloadedRequestorLocations]);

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
        setSelectedProduct(null);
        setProducts([]);

        getProductCatalogByInvType(token, Number(selectedInvType))
            .then((res) => {
                if (res.status && res.data?.[0]) {
                    setProducts(res.data[0]);
                }
            })
            .catch(() => toast.error("Failed to load products"))
            .finally(() => setLoadingProducts(false));
    }, [selectedInvType]);

    // ========================================================================
    // RESET LOCATION WHEN SWITCH TOGGLES
    // ========================================================================

    React.useEffect(() => {
        setSelectedLocation(null);
    }, [assignDeploy]);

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

    const isFormValid = React.useMemo(() => {
        if (!name.trim()) return false;
        if (!code.trim()) return false;
        if (!serialNo.trim()) return false;
        if (!selectedInvType) return false;
        if (!selectedProduct) return false;
        if (!selectedLocation) return false;
        if (isConsumable && (!quantity || Number(quantity) < 1)) return false;
        return true;
    }, [name, code, serialNo, selectedInvType, selectedProduct, selectedLocation, isConsumable, quantity]);

    // ========================================================================
    // SUBMIT HANDLER
    // ========================================================================

    const handleSubmit = async () => {
        if (!isFormValid) {
            toast.error("Please fill in all required fields");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Authentication token not found");
            return;
        }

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

            // Optional fields
            if (description.trim()) payload.description = description.trim();
            if (model.trim()) payload.model = model.trim();
            if (make.trim()) payload.make = make.trim();
            if (manufacturer.trim()) payload.manufacturer = manufacturer.trim();
            if (purchaseCost && Number(purchaseCost) > 0) {
                payload.purchase_cost = Number(purchaseCost);
            }

            // Consumable quantity
            if (isConsumable) {
                payload.asset_quantity = Number(quantity);
            } else {
                payload.asset_quantity = "";
            }

            // Location / Requestor
            if (assignDeploy) {
                // checked_out_to = user_id from requestor location
                payload.checked_out_to = Number(selectedLocation);
            } else {
                // location_id = id from all locations optimised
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
                const errorMsg =
                    typeof response.error === "object"
                        ? (response.error as any)?.message || "Failed to create inventory"
                        : "Failed to create inventory";
                toast.error(errorMsg);
            }
        } catch (error) {
            const errorMsg =
                error instanceof Error ? error.message : "An unexpected error occurred";
            toast.error(errorMsg);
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
                    <DialogTitle>Add New Inventory</DialogTitle>
                    <DialogDescription>
                        Fill in the details below to create a new inventory item.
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
                                disabled={isSubmitting}
                            />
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
                                disabled={isSubmitting}
                            />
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
                                disabled={isSubmitting || loadingInvTypes}
                            />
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
                                    placeholder={
                                        loadingProducts
                                            ? "Loading products..."
                                            : "Select product"
                                    }
                                    disabled={isSubmitting || loadingProducts}
                                />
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
                                />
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

                    {/* Switch: Assign / Deploy */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <Label htmlFor="inv-assign-deploy" className="cursor-pointer">
                                Do you want to deploy this inventory to the requestor&apos;s location?
                            </Label>
                            <Switch
                                id="inv-assign-deploy"
                                checked={assignDeploy}
                                onCheckedChange={setAssignDeploy}
                                disabled={isSubmitting}
                                className="cursor-pointer"
                            />
                        </div>

                        {/* Location ComboBox */}
                        <div className="space-y-2">
                            <Label>
                                {assignDeploy
                                    ? "Requestor's Location"
                                    : "Initial Inventory Location"}{" "}
                                <span className="text-destructive">*</span>
                            </Label>
                            {assignDeploy ? (
                                <ComboBox
                                    options={requestorLocationOptions}
                                    value={selectedLocation}
                                    onChange={setSelectedLocation}
                                    placeholder={
                                        loadingReqLocations
                                            ? "Loading requestor locations..."
                                            : "Select requestor location"
                                    }
                                    disabled={isSubmitting || loadingReqLocations}
                                />
                            ) : (
                                <ComboBox
                                    options={locationOptions}
                                    value={selectedLocation}
                                    onChange={setSelectedLocation}
                                    placeholder={
                                        loadingLocations
                                            ? "Loading locations..."
                                            : "Select initial location"
                                    }
                                    disabled={isSubmitting || loadingLocations}
                                />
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
                        onClick={handleSubmit}
                        disabled={!isFormValid || isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            "Add New Inventory"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
