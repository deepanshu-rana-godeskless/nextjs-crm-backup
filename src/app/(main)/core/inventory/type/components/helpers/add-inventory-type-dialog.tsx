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
import { Loader2, Plus, Pencil } from "lucide-react";
import { toast } from "sonner";
import {
    createInventoryType,
    updateInventoryType,
} from "../../services/index";
import {
    hasFormChanged,
    validateInventoryTypeForm,
} from "../../lib/inventory-type-utils";
import type {
    InventoryType,
    CreateInventoryTypePayload,
    UpdateInventoryTypePayload,
} from "../../types/inventory-type";

interface AddInventoryTypeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode?: "add" | "edit";
    editData?: InventoryType | null;
    onSuccess?: () => void;
}

export function AddInventoryTypeDialog({
    open,
    onOpenChange,
    mode = "add",
    editData,
    onSuccess,
}: AddInventoryTypeDialogProps) {
    // ========================================================================
    // FORM STATE
    // ========================================================================

    const [name, setName] = React.useState("");
    const [description, setDescription] = React.useState("");

    // ========================================================================
    // LOADING STATE
    // ========================================================================

    const [isSubmitting, setIsSubmitting] = React.useState(false);

    // ========================================================================
    // FORM VALIDATION & CHANGE DETECTION
    // ========================================================================

    const isNameEmpty = !name || !name.trim();

    // For edit mode, check if form has changed
    const hasChanges = React.useMemo(() => {
        if (mode === "add") return !isNameEmpty;
        if (!editData) return false;
        return hasFormChanged(editData.name, editData.description, name, description);
    }, [name, description, mode, editData, isNameEmpty]);

    // ========================================================================
    // RESET FORM ON DIALOG OPEN/CLOSE
    // ========================================================================

    React.useEffect(() => {
        if (!open) {
            // Reset form when dialog closes
            setName("");
            setDescription("");
            return;
        }

        // Pre-populate form in edit mode
        if (mode === "edit" && editData) {
            setName(editData.name);
            setDescription(editData.description || "");
        } else {
            setName("");
            setDescription("");
        }
    }, [open, mode, editData]);

    // ========================================================================
    // HANDLE DIALOG CLOSE
    // ========================================================================

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            setName("");
            setDescription("");
        }
        onOpenChange(newOpen);
    };

    // ========================================================================
    // EXTRACT ERROR MESSAGE FROM VARIOUS RESPONSE FORMATS
    // ========================================================================

    const extractErrorMessage = (
        errorObj: any,
        fallbackMessage: string
    ): string => {
        if (!errorObj) return fallbackMessage;

        let extractedMessage = fallbackMessage;

        // Try common error field names in order
        // 1. Check for "msg" (API's actual field)
        if (errorObj.msg && typeof errorObj.msg === "string") {
            extractedMessage = errorObj.msg;
        }
        // 2. Check for "detail" (common REST API pattern)
        else if (errorObj.detail && typeof errorObj.detail === "string") {
            extractedMessage = errorObj.detail;
        }
        // 3. Check for "message" (common generic pattern)
        else if (errorObj.message && typeof errorObj.message === "string") {
            const msg = errorObj.message;

            // Defensive: if message looks like stringified JSON (happens due to api-utils issue),
            // try to parse it and extract the actual error message
            if (msg.startsWith("{") && msg.endsWith("}")) {
                try {
                    const parsed = JSON.parse(msg);
                    // Try to extract msg from the parsed object
                    if (parsed.error?.msg) extractedMessage = parsed.error.msg;
                    else if (parsed.msg) extractedMessage = parsed.msg;
                    else if (parsed.error?.detail) extractedMessage = parsed.error.detail;
                    else if (parsed.error?.message) extractedMessage = parsed.error.message;
                    else extractedMessage = msg;
                } catch {
                    // If parsing fails, use the original error message
                    extractedMessage = msg;
                }
            } else {
                extractedMessage = msg;
            }
        }
        // 4. Check for nested "error" object with its own message
        else if (errorObj.error && typeof errorObj.error === "object") {
            return extractErrorMessage(errorObj.error, fallbackMessage);
        }
        // 5. If errorObj is a string itself (edge case), return it
        else if (typeof errorObj === "string" && errorObj.trim()) {
            extractedMessage = errorObj;
        }

        // Map specific backend messages to user-friendly messages
        if (extractedMessage.includes("This asset type is already exist.")) {
            return "An inventory type with this name already exists. Please use a different name.";
        }

        return extractedMessage;
    };

    // ========================================================================
    // HANDLE SUBMIT (CREATE OR UPDATE)
    // ========================================================================

    const handleSubmit = async () => {
        // Validate form
        const validationError = validateInventoryTypeForm(name, description);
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
                // === CREATE MODE ===
                const payload: CreateInventoryTypePayload = {
                    name: name.trim(),
                    description: description.trim() || null,
                };

                const response = await createInventoryType(token, payload);

                if (!response.status) {
                    const errorMessage = extractErrorMessage(
                        response.error,
                        "Failed to create inventory type"
                    );
                    throw new Error(errorMessage);
                }

                toast.success("Inventory type created successfully");
                handleOpenChange(false);
                onSuccess?.();
            } else if (mode === "edit" && editData) {
                // === EDIT MODE ===
                const payload: UpdateInventoryTypePayload = {
                    id: editData.id,
                    name: name.trim(),
                    description: description.trim() || null,
                };

                const response = await updateInventoryType(token, editData.id, payload);

                if (!response.status) {
                    const errorMessage = extractErrorMessage(
                        response.error,
                        "Failed to update inventory type"
                    );
                    throw new Error(errorMessage);
                }

                toast.success("Inventory type updated successfully");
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
    const dialogTitle = isEditMode
        ? "Edit Inventory Type"
        : "Add New Inventory Type";

    const submitButtonText = isEditMode ? "Update Inventory Type" : "Add Inventory Type";
    const submitButtonIcon = isEditMode ? Pencil : Plus;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                {/* HEADER */}
                <DialogHeader>
                    <DialogTitle>{dialogTitle}</DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update the inventory type details below"
                            : "Add a new inventory type by providing the name and optional description"}
                    </DialogDescription>
                </DialogHeader>

                {/* FORM */}
                <div className="grid gap-4 py-4">
                    {/* Name Field */}
                    <div className="grid gap-2">
                        <Label htmlFor="inventory-type-name">
                            Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="inventory-type-name"
                            placeholder="Enter inventory type name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isSubmitting}
                            className="text-sm"
                        />
                        {isNameEmpty && mode === "add" && (
                            <p className="text-xs text-red-500">Name is required</p>
                        )}
                    </div>

                    {/* Description Field */}
                    <div className="grid gap-2">
                        <Label htmlFor="inventory-type-description">
                            Description <span className="text-gray-400">(Optional)</span>
                        </Label>
                        <Textarea
                            id="inventory-type-description"
                            placeholder="Enter description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={isSubmitting}
                            rows={4}
                            className="text-sm resize-none"
                        />
                        <p className="text-xs text-muted-foreground">
                            {description.length}/1000 characters
                        </p>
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
                        disabled={!hasChanges || isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {isEditMode ? "Updating" : "Adding"}...
                            </>
                        ) : (
                            <>
                                {React.createElement(submitButtonIcon, {
                                    className: "mr-2 h-4 w-4",
                                })}
                                {submitButtonText}
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
