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
import { Textarea } from "@/components/ui/textarea";
import { ComboBox } from "@/components/ui/combobox";
import type { ComboBoxOption } from "@/components/ui/combobox";
import { Loader2, Plus, Pencil } from "lucide-react";
import { toast } from "sonner";
import { getAllInvAssetTypes, mutateProductCatalog } from "../../services/index";
import {
    validateProductCatalogForm,
    hasProductFormChanged,
} from "../../lib/product-catalog-utils";
import type {
    ProductCatalogItem,
    InvAssetType,
    CreateProductCatalogPayload,
    UpdateProductCatalogPayload,
} from "../../types/product-catalog";

interface AddProductCatalogDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode?: "add" | "edit";
    editData?: ProductCatalogItem | null;
    onSuccess?: () => void;
}

export function AddProductCatalogDialog({
    open,
    onOpenChange,
    mode = "add",
    editData,
    onSuccess,
}: AddProductCatalogDialogProps) {
    // ========================================================================
    // FORM STATE
    // ========================================================================

    const [name, setName] = React.useState("");
    const [description, setDescription] = React.useState("");
    const [selectedInvTypeId, setSelectedInvTypeId] = React.useState<number | null>(null);

    // ========================================================================
    // INVENTORY TYPE COMBOBOX STATE
    // ========================================================================

    const [invAssetTypes, setInvAssetTypes] = React.useState<InvAssetType[]>([]);
    const [loadingTypes, setLoadingTypes] = React.useState(false);

    // ========================================================================
    // LOADING STATE
    // ========================================================================

    const [isSubmitting, setIsSubmitting] = React.useState(false);

    // ========================================================================
    // COMBOBOX OPTIONS
    // ========================================================================

    const comboBoxOptions: ComboBoxOption[] = React.useMemo(
        () =>
            invAssetTypes.map((t) => ({
                value: String(t.id),
                label: t.name,
            })),
        [invAssetTypes]
    );

    // ========================================================================
    // FORM VALIDATION & CHANGE DETECTION
    // ========================================================================

    const isFormValid = React.useMemo(() => {
        return !!(name && name.trim() && selectedInvTypeId);
    }, [name, selectedInvTypeId]);

    const hasChanges = React.useMemo(() => {
        if (mode === "add") return isFormValid;
        if (!editData) return false;
        return hasProductFormChanged(
            editData.product_name,
            editData.description,
            editData.inv_asset_type_id,
            name,
            description,
            selectedInvTypeId
        );
    }, [name, description, selectedInvTypeId, mode, editData, isFormValid]);

    // ========================================================================
    // FETCH INVENTORY TYPES ON DIALOG OPEN
    // ========================================================================

    React.useEffect(() => {
        if (!open) return;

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
                console.error("Failed to fetch inventory types:", err);
                toast.error("Failed to load inventory types");
            } finally {
                setLoadingTypes(false);
            }
        };

        fetchTypes();
    }, [open]);

    // ========================================================================
    // RESET / PRE-POPULATE FORM ON DIALOG OPEN/CLOSE
    // ========================================================================

    React.useEffect(() => {
        if (!open) {
            setName("");
            setDescription("");
            setSelectedInvTypeId(null);
            return;
        }

        if (mode === "edit" && editData) {
            setName(editData.product_name);
            setDescription(editData.description || "");
            setSelectedInvTypeId(editData.inv_asset_type_id);
        } else {
            setName("");
            setDescription("");
            setSelectedInvTypeId(null);
        }
    }, [open, mode, editData]);

    // ========================================================================
    // HANDLE DIALOG CLOSE
    // ========================================================================

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            setName("");
            setDescription("");
            setSelectedInvTypeId(null);
        }
        onOpenChange(newOpen);
    };

    // ========================================================================
    // HANDLE SUBMIT (CREATE OR UPDATE)
    // ========================================================================

    const handleSubmit = async () => {
        const validationError = validateProductCatalogForm(name, selectedInvTypeId);
        if (validationError) {
            toast.error(validationError);
            return;
        }

        setIsSubmitting(true);

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("No access token found");
            }

            if (mode === "add") {
                const payload: CreateProductCatalogPayload = {
                    operation_type: "create",
                    product_name: name.trim(),
                    product_description: description.trim(),
                    product_inv_asset_type_id: selectedInvTypeId!,
                };

                const response = await mutateProductCatalog(token, payload);

                if (!response.status) {
                    throw new Error(
                        response.error?.detail ||
                        response.error?.message ||
                        "Failed to create product"
                    );
                }

                toast.success("Product created successfully");
                handleOpenChange(false);
                onSuccess?.();
            } else if (mode === "edit" && editData) {
                const payload: UpdateProductCatalogPayload = {
                    operation_type: "update",
                    product_catalog_id: editData.id,
                    product_name: name.trim(),
                    product_description: description.trim(),
                    product_inv_asset_type_id: selectedInvTypeId!,
                };

                const response = await mutateProductCatalog(token, payload);

                if (!response.status) {
                    throw new Error(
                        response.error?.detail ||
                        response.error?.message ||
                        "Failed to update product"
                    );
                }

                toast.success("Product updated successfully");
                handleOpenChange(false);
                onSuccess?.();
            }
        } catch (err: any) {
            console.error("Submission error:", err);
            toast.error(err.message || "An error occurred");
        } finally {
            setIsSubmitting(false);
        }
    };

    // ========================================================================
    // DETERMINE DIALOG TITLE & BUTTON TEXT
    // ========================================================================

    const isEditMode = mode === "edit";
    const dialogTitle = isEditMode ? "Edit Product" : "Add New Product";
    const submitButtonText = isEditMode ? "Update Product" : "Add Product";
    const SubmitIcon = isEditMode ? Pencil : Plus;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                {/* HEADER */}
                <DialogHeader>
                    <DialogTitle>{dialogTitle}</DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update the product details below"
                            : "Add a new product by providing the name, description and inventory type"}
                    </DialogDescription>
                </DialogHeader>

                {/* FORM */}
                <div className="grid gap-4 py-4">
                    {/* Name Field (Required) */}
                    <div className="grid gap-2">
                        <Label htmlFor="product-name">
                            Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="product-name"
                            placeholder="Enter product name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isSubmitting}
                            className="text-sm"
                        />
                    </div>

                    {/* Description Field (Optional) */}
                    <div className="grid gap-2">
                        <Label htmlFor="product-description">
                            Description <span className="text-gray-400">(Optional)</span>
                        </Label>
                        <Textarea
                            id="product-description"
                            placeholder="Enter description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={isSubmitting}
                            rows={3}
                            className="text-sm resize-none"
                        />
                    </div>

                    {/* Inventory Type ComboBox (Required) */}
                    <div className="grid gap-2">
                        <Label>
                            Inventory Type <span className="text-red-500">*</span>
                        </Label>
                        {loadingTypes ? (
                            <div className="flex items-center gap-2 h-10 px-3 text-sm text-muted-foreground border rounded-md">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Loading inventory types...
                            </div>
                        ) : (
                            <ComboBox
                                options={comboBoxOptions}
                                value={selectedInvTypeId ? String(selectedInvTypeId) : null}
                                onChange={(val) =>
                                    setSelectedInvTypeId(val ? Number(val) : null)
                                }
                                placeholder="Select inventory type"
                                disabled={isSubmitting}
                            />
                        )}
                    </div>
                </div>

                {/* FOOTER */}
                <DialogFooter className="flex gap-2 sm:justify-between">
                    <Button
                        variant="outline"
                        onClick={() => handleOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={!isFormValid || !hasChanges || isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {isEditMode ? "Updating" : "Adding"}...
                            </>
                        ) : (
                            <>
                                <SubmitIcon className="mr-2 h-4 w-4" />
                                {submitButtonText}
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
