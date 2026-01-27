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
import KBFileUpload from "@/components/ui/kb-file-upload";
import { Loader2, Plus, Pencil, Save, X, Link as LinkIcon, Upload } from "lucide-react";
import { toast } from "sonner";
import {
    createKnowledgeBase,
    updateKnowledgeBase,
    uploadAsset,
} from "../../../services";
import {
    parseTags,
    formatTags,
    validateKBForm,
    extractErrorMessage,
    isValidUrl,
    getAssetTypeFromFile,
    shouldDisableAttachment,
    shouldDisableLink,
    hasAttachment,
    hasExternalLink,
} from "../../../lib/kb-utils";
import type {
    KnowledgeBase,
    CreateKBPayload,
    UpdateKBPayload,
    KBFormState,
    KBFormErrors,
} from "../../../types/knowledge-base";

interface AddKnowledgeBaseDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode?: "create" | "edit";
    kbToEdit?: KnowledgeBase;
    onSuccess?: () => void;
}

export function AddKnowledgeBaseDialog({
    open,
    onOpenChange,
    mode = "create",
    kbToEdit,
    onSuccess,
}: AddKnowledgeBaseDialogProps) {
    // ========================================================================
    // FORM STATE
    // ========================================================================

    const [formState, setFormState] = React.useState<KBFormState>({
        name: "",
        tags: [],
        externalLink: "",
        attachment: null,
        attachmentId: undefined,
    });

    const [formErrors, setFormErrors] = React.useState<KBFormErrors>({});
    const [tagInput, setTagInput] = React.useState("");
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [removedExistingAttachment, setRemovedExistingAttachment] = React.useState(false);

    // ========================================================================
    // RESET FORM STATE
    // ========================================================================

    const resetForm = React.useCallback(() => {
        setFormState({
            name: "",
            tags: [],
            externalLink: "",
            attachment: null,
            attachmentId: undefined,
        });
        setFormErrors({});
        setTagInput("");
        setIsSubmitting(false);
        setRemovedExistingAttachment(false);
    }, []);

    // ========================================================================
    // POPULATE FORM FOR EDIT MODE
    // ========================================================================

    React.useEffect(() => {
        if (!open) {
            resetForm();
            return;
        }

        if (mode === "edit" && kbToEdit) {
            setFormState({
                name: kbToEdit.kb_name || "",
                tags: parseTags(kbToEdit.tags || ""),
                externalLink: kbToEdit.external_kb_link || "",
                attachment: null, // Don't pre-populate file input
                attachmentId: hasAttachment(kbToEdit) ? kbToEdit.attachment?.id : undefined,
            });
        } else {
            resetForm();
        }
    }, [open, mode, kbToEdit, resetForm]);

    // ========================================================================
    // FORM FIELD HANDLERS
    // ========================================================================

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormState((prev) => ({ ...prev, name: e.target.value }));
        if (formErrors.name) {
            setFormErrors((prev) => ({ ...prev, name: undefined }));
        }
    };

    const handleExternalLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setFormState((prev) => ({
            ...prev,
            externalLink: value,
            // Clear attachment if valid link is entered
            ...(value && isValidUrl(value) ? { attachment: null } : {}),
        }));
        if (formErrors.externalLink) {
            setFormErrors((prev) => ({ ...prev, externalLink: undefined }));
        }
    };

    const handleAttachmentChange = (file: File | null) => {
        setFormState((prev) => ({
            ...prev,
            attachment: file,
            // Clear external link if file is selected
            ...(file ? { externalLink: "" } : {}),
        }));
        if (formErrors.attachment) {
            setFormErrors((prev) => ({ ...prev, attachment: undefined }));
        }
    };

    const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && tagInput.trim()) {
            e.preventDefault();
            const newTag = tagInput.trim();
            
            if (!formState.tags.includes(newTag)) {
                setFormState((prev) => ({
                    ...prev,
                    tags: [...prev.tags, newTag],
                }));
            }
            
            setTagInput("");
            if (formErrors.tags) {
                setFormErrors((prev) => ({ ...prev, tags: undefined }));
            }
        }
    };

    const handleRemoveTag = (indexToRemove: number) => {
        setFormState((prev) => ({
            ...prev,
            tags: prev.tags.filter((_, index) => index !== indexToRemove),
        }));
    };

    // ========================================================================
    // FORM VALIDATION
    // ========================================================================

    const validateForm = (): boolean => {
        const validation = validateKBForm(
            formState.name,
            formState.tags,
            formState.externalLink,
            formState.attachment,
            formState.attachmentId
        );

        if (validation) {
            setFormErrors({ name: validation });
            return false;
        }

        setFormErrors({});
        return true;
    };

    // ========================================================================
    // FORM SUBMISSION
    // ========================================================================

    const handleSubmit = async () => {
        if (!validateForm()) return;

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("No access token found");
            return;
        }

        try {
            setIsSubmitting(true);

            const loadingMsg = mode === "create" ? "Creating knowledge base..." : "Updating knowledge base...";
            const toastId = toast.loading(loadingMsg);

            if (mode === "create") {
                // CREATE MODE: Directly call createKnowledgeBase
                // The API handles file upload internally via FormData
                const payload: CreateKBPayload = {
                    kb_name: formState.name,
                    tags: formatTags(formState.tags),
                };

                if (formState.externalLink) {
                    // Creating with external link
                    payload.external_kb_link = formState.externalLink;
                } else if (formState.attachment) {
                    // Creating with file attachment
                    payload.file_name = formState.attachment.name;
                    const assetType = getAssetTypeFromFile(formState.attachment);
                    if (assetType !== null) {
                        payload.asset_type = assetType;
                    }
                }

                // Pass file to createKnowledgeBase if attachment exists
                const response = await createKnowledgeBase(
                    token,
                    payload,
                    formState.attachment || undefined
                );

                if (!response.status) {
                    toast.dismiss(toastId);
                    const errorMsg = extractErrorMessage(response, "Failed to create knowledge base");
                    toast.error(errorMsg);
                    return;
                }

                toast.dismiss(toastId);
                toast.success("Knowledge base created successfully");
            } else {
                // EDIT MODE
                if (!kbToEdit?.id) {
                    toast.dismiss(toastId);
                    toast.error("Missing knowledge base ID");
                    return;
                }

                let assetId: number | undefined = undefined;

                // Only upload new asset if user added a NEW attachment (replacing link or existing attachment)
                if (formState.attachment) {
                    const assetType = getAssetTypeFromFile(formState.attachment);
                    if (!assetType) {
                        toast.dismiss(toastId);
                        toast.error("Invalid file type. Please upload an image or PDF.");
                        return;
                    }

                    const uploadResponse = await uploadAsset(token, formState.attachment, assetType);
                    
                    if (!uploadResponse.status || !uploadResponse.data?.[0]?.id) {
                        toast.dismiss(toastId);
                        // Parse error message from multipart API response
                        const errorMsg = (uploadResponse.error as { msg?: string })?.msg || 
                                        extractErrorMessage(uploadResponse, "Failed to upload attachment");
                        toast.error(errorMsg);
                        return;
                    }

                    assetId = uploadResponse.data[0].id;
                }

                const payload: UpdateKBPayload = {
                    id: kbToEdit.id,
                    kb_name: formState.name,
                    external_kb_link: formState.externalLink || "",
                    tags: formatTags(formState.tags),
                };

                // If new attachment was uploaded, include attachment_id
                if (assetId) {
                    payload.attachment_id = assetId;
                }

                const response = await updateKnowledgeBase(token, kbToEdit.id, payload);

                if (!response.status) {
                    toast.dismiss(toastId);
                    const errorMsg = extractErrorMessage(response, "Failed to update knowledge base");
                    toast.error(errorMsg);
                    return;
                }

                toast.dismiss(toastId);
                toast.success("Knowledge base updated successfully");
            }

            // Success - close dialog and refresh data
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            console.error("Error submitting form:", error);
            toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
        } finally {
            setIsSubmitting(false);
        }
    };

    // ========================================================================
    // COMPUTED VALUES
    // ========================================================================

    // If user removed the existing attachment, don't consider it for link disabling
    const effectiveHasAttachment = !removedExistingAttachment && (formState.attachment || formState.attachmentId);
    const isLinkDisabled = shouldDisableLink(effectiveHasAttachment ? { attachment: formState.attachment || { id: formState.attachmentId } } : {});
    const isAttachmentDisabled = shouldDisableAttachment(formState.externalLink);
    const hasExistingAttachment = mode === "edit" && kbToEdit && hasAttachment(kbToEdit);
    
    // Check if either link or attachment is provided for create button validation
    // Account for removed existing attachment
    const hasLinkOrAttachment = Boolean(
        formState.externalLink || 
        formState.attachment || 
        (mode === "edit" && !removedExistingAttachment && (formState.attachmentId || hasExistingAttachment))
    );
    
    // Button should be disabled if any required fields are missing (both create and edit)
    const isCreateDisabled = isSubmitting || (
        !formState.name.trim() ||           // KB name is required
        formState.tags.length === 0 ||     // At least one tag is required
        !hasLinkOrAttachment               // Either link or attachment is required
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md max-h-[90vh] flex flex-col">
                <DialogHeader className="flex-shrink-0">
                    <DialogTitle className="flex items-center gap-2">
                        {mode === "create" ? (
                            <>
                                <Plus className="h-5 w-5" />
                                Add Knowledge Base
                            </>
                        ) : (
                            <>
                                <Pencil className="h-5 w-5" />
                                Edit Knowledge Base
                            </>
                        )}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === "create"
                            ? "Create a new knowledge base article with either a link or attachment."
                            : "Update the knowledge base article information."}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto space-y-4 p-2">
                    {/* Knowledge Base Name */}
                    <div className="space-y-2">
                        <Label htmlFor="kb-name" className="text-sm font-medium">
                            Knowledge Base Name *
                        </Label>
                        <Input
                            id="kb-name"
                            type="text"
                            placeholder="Enter knowledge base name"
                            value={formState.name}
                            onChange={handleNameChange}
                            disabled={isSubmitting}
                            className={formErrors.name ? "border-red-500" : ""}
                        />
                        {formErrors.name && (
                            <p className="text-sm text-red-600">{formErrors.name}</p>
                        )}
                    </div>

                    {/* Tags */}
                    <div className="space-y-2">
                        <Label htmlFor="kb-tags" className="text-sm font-medium">
                            Tags *
                        </Label>
                        <Input
                            id="kb-tags"
                            type="text"
                            placeholder="Type a tag and press Enter"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleTagInputKeyDown}
                            disabled={isSubmitting}
                            className={formErrors.tags ? "border-red-500" : ""}
                        />
                        {formState.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                                {formState.tags.map((tag, index) => (
                                    <div
                                        key={index}
                                        className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                                    >
                                        {tag}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveTag(index)}
                                            disabled={isSubmitting}
                                            className="hover:bg-blue-200 rounded"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {formErrors.tags && (
                            <p className="text-sm text-red-600">{formErrors.tags}</p>
                        )}
                    </div>

                    {/* External Link */}
                    <div className="space-y-2">
                        <Label htmlFor="kb-link" className="text-sm font-medium flex items-center gap-2">
                            <LinkIcon className="h-4 w-4" />
                            Knowledge Base Link
                        </Label>
                        <Input
                            id="kb-link"
                            type="url"
                            placeholder="https://example.com"
                            value={formState.externalLink}
                            onChange={handleExternalLinkChange}
                            disabled={isSubmitting || isLinkDisabled}
                            className={formErrors.externalLink ? "border-red-500" : ""}
                        />
                        {isLinkDisabled && (
                            <p className="text-xs text-muted-foreground">
                                Remove attachment to enable link field
                            </p>
                        )}
                        {formErrors.externalLink && (
                            <p className="text-sm text-red-600">{formErrors.externalLink}</p>
                        )}
                    </div>

                    {/* OR Divider */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">OR</span>
                        </div>
                    </div>

                    {/* Attachment Upload */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium flex items-center gap-2">
                            <Upload className="h-4 w-4" />
                            Attachment
                        </Label>
                        
                        {hasExistingAttachment && !formState.attachment && !removedExistingAttachment && (
                            <div className="relative p-3 bg-blue-50 border border-blue-200 rounded-md">
                                <div className="flex items-center gap-3">
                                    {kbToEdit?.attachment?.attachment ? (
                                        <img
                                            src={kbToEdit.attachment.attachment}
                                            alt="Current attachment"
                                            className="h-12 w-12 rounded-md object-cover border"
                                        />
                                    ) : (
                                        <div className="h-12 w-12 rounded-md bg-blue-100 flex items-center justify-center">
                                            <Upload className="h-6 w-6 text-blue-600" />
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-blue-800 truncate">
                                            {kbToEdit?.attachment?.name || "Current Attachment"}
                                        </p>
                                        <p className="text-xs text-blue-600">
                                            Click × to remove and add a link instead
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setRemovedExistingAttachment(true)}
                                        disabled={isSubmitting}
                                        className="h-8 w-8 p-0 text-blue-600 hover:text-red-600 hover:bg-red-50"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                        
                        <KBFileUpload
                            file={formState.attachment || null}
                            setFile={(file) => handleAttachmentChange(file)}
                            disabled={isSubmitting || isAttachmentDisabled}
                        />
                        {isAttachmentDisabled && (
                            <p className="text-xs text-muted-foreground">
                                Clear link field to enable file upload
                            </p>
                        )}
                        {formErrors.attachment && (
                            <p className="text-sm text-red-600">{formErrors.attachment}</p>
                        )}
                    </div>
                </div>

                <DialogFooter className="flex-shrink-0">
                    <div className="flex items-center justify-between w-full gap-2">
                        {mode === "create" && !hasLinkOrAttachment ? (
                            <p className="text-xs text-amber-600">
                                Please add a link or attachment to create
                            </p>
                        ) : (
                            <div />
                        )}
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isSubmitting}
                                className="cursor-pointer"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={isCreateDisabled}
                                className="gap-2 cursor-pointer"
                            >
                                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                {mode === "create" ? "Create" : "Update"}
                            </Button>
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}