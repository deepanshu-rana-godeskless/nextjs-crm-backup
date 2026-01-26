"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { toast } from "sonner";
import { Loader2, Plus, Edit } from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createSkill, updateSkill } from "../../../services";
import type { Skill, CreateSkillPayload, UpdateSkillPayload } from "../../../types/skills";

// Form validation schema
const formSchema = z.object({
    name: z.string().min(1, "Skill name is required").max(100, "Skill name must be less than 100 characters"),
    description: z.string().optional().default(""),
});

type FormValues = z.infer<typeof formSchema>;

interface AddSkillDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    skill?: Skill;
    onSuccess?: () => void;
    isLoading?: boolean;
}

export function AddSkillDialog({
    open = false,
    onOpenChange,
    skill,
    onSuccess,
    isLoading = false,
}: AddSkillDialogProps) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const isEditMode = !!skill;

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: skill?.name || "",
            description: skill?.description || "",
        },
    });

    const nameValue = form.watch("name") || "";

    // Reset form when dialog opens/closes or skill changes
    React.useEffect(() => {
        if (!open) {
            // Dialog closing - reset everything
            form.reset();
        } else if (skill) {
            // Dialog opening in EDIT mode - populate with skill data
            form.reset({
                name: skill.name,
                description: skill.description || "",
            });
        } else {
            // Dialog opening in ADD mode - reset to defaults
            form.reset({
                name: "",
                description: "",
            });
        }
    }, [open, skill, form]);

    const onSubmit = async (values: FormValues) => {
        const token = localStorage.getItem("token") || null;
        if (!token) {
            toast.error("No access token found");
            return;
        }

        try {
            setIsSubmitting(true);

            if (isEditMode) {
                // UPDATE MODE
                if (!skill?.id) {
                    toast.error("Skill ID is missing");
                    return;
                }

                const updatePayload: UpdateSkillPayload = {
                    id: skill.id,
                    name: values.name.trim(),
                    description: values.description?.trim() || "",
                    is_active: skill.is_active,
                    name_es: skill.name_es || values.name.trim(),
                    name_pt: skill.name_pt || values.name.trim(),
                    name_de: skill.name_de || values.name.trim(),
                    name_fr: skill.name_fr || values.name.trim(),
                };

                const toastId = toast.loading("Updating skill...");
                const response = await updateSkill(token, skill.id, updatePayload);

                if (!response.status) {
                    toast.dismiss(toastId);
                    toast.error("Failed to update skill");
                    return;
                }

                toast.dismiss(toastId);
                toast.success(response.data?.[0]?.msg || "Skill updated successfully");
                onSuccess?.();
                onOpenChange?.(false);
            } else {
                // CREATE MODE
                const createPayload: CreateSkillPayload = {
                    name: values.name.trim(),
                    description: values.description?.trim() || "",
                };

                const toastId = toast.loading("Creating skill...");
                const response = await createSkill(token, createPayload);

                if (!response.status) {
                    toast.dismiss(toastId);
                    toast.error("Failed to create skill");
                    return;
                }

                toast.dismiss(toastId);
                toast.success("Skill created successfully");
                onSuccess?.();
                onOpenChange?.(false);
            }
        } catch (error) {
            console.error("Error submitting skill:", error);
            toast.error(isEditMode ? "Failed to update skill" : "Failed to create skill");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        // Reset form to original values
        if (skill) {
            form.reset({
                name: skill.name,
                description: skill.description || "",
            });
        } else {
            form.reset({
                name: "",
                description: "",
            });
        }
        onOpenChange?.(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        {isEditMode ? (
                            <>
                                <Edit className="h-5 w-5" />
                                Edit Skill
                            </>
                        ) : (
                            <>
                                <Plus className="h-5 w-5" />
                                Add New Skill
                            </>
                        )}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update the skill information below."
                            : "Create a new skill with the details below. Skill name is required."}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {/* Skill Name Field - Required */}
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        Skill Name <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Enter skill name"
                                            disabled={isSubmitting || isLoading}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Description Field - Optional */}
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Enter skill description (optional)"
                                            className="min-h-[80px]"
                                            disabled={isSubmitting || isLoading}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Form Actions */}
                        <div className="flex justify-between gap-2 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleCancel}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting || !nameValue.trim() || isLoading}
                                className="gap-2"
                            >
                                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                {isEditMode ? "Update Skill" : "Add Skill"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}