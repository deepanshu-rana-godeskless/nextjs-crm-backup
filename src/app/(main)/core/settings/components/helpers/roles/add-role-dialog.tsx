"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";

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
import { createRole, updateRole } from "../../../services";
import type { Role, CreateRolePayload, UpdateRolePayload } from "../../../types/roles";

// Form validation schema
const formSchema = z.object({
    name: z.string().min(1, "Role name is required").max(100, "Role name must be less than 100 characters"),
    description: z.string().optional().default(""),
});

type FormValues = z.infer<typeof formSchema>;

interface AddRoleDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    role?: Role;
    onSuccess?: () => void;
    isLoading?: boolean;
}

export function AddRoleDialog({
    open = false,
    onOpenChange,
    role,
    onSuccess,
    isLoading = false,
}: AddRoleDialogProps) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const isEditMode = !!role;

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: role?.name || "",
            description: role?.description || "",
        },
    });

    const nameValue = form.watch("name") || "";

    // Reset form when dialog opens/closes or role changes
    React.useEffect(() => {
        if (!open) {
            // Dialog closing - reset everything
            form.reset();
        } else if (role) {
            // Dialog opening in EDIT mode - populate with role data
            form.reset({
                name: role.name,
                description: role.description || "",
            });
        } else {
            // Dialog opening in ADD mode - reset to defaults
            form.reset({
                name: "",
                description: "",
            });
        }
    }, [open, role, form]);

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
                if (!role?.id) {
                    toast.error("Invalid role ID");
                    return;
                }

                const payload: UpdateRolePayload = {
                    id: role.id,
                    name: role.name,
                    fw_id: role.fw_id,
                    description: values.description,
                    source: role.source,
                    is_system_generated: role.is_system_generated,
                };

                const toastId = toast.loading("Updating role...");
                const response = await updateRole(token, role.id, payload);

                if (!response.status) {
                    toast.dismiss(toastId);
                    toast.error("Failed to update role");
                    return;
                }

                toast.dismiss(toastId);
                toast.success("Role updated successfully");
            } else {
                // CREATE MODE
                const payload: CreateRolePayload = {
                    name: values.name,
                    description: values.description || undefined,
                };

                const toastId = toast.loading("Creating role...");
                const response = await createRole(token, payload);

                if (!response.status) {
                    toast.dismiss(toastId);
                    toast.error("Failed to create role");
                    return;
                }

                toast.dismiss(toastId);
                toast.success("Role created successfully");
            }

            form.reset();
            onOpenChange?.(false);
            onSuccess?.();
        } catch (error) {
            console.error("Error:", error);
            toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isEditMode ? "Edit Role" : "Add New Role"}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update the role details below."
                            : "Create a new role with the details below."}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {/* Role Name */}
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Role Name</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="e.g., Admin, Field Agent"
                                            {...field}
                                            disabled={isSubmitting}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Description */}
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Optional: Describe the purpose of this role..."
                                            className="resize-none h-20"
                                            {...field}
                                            disabled={isSubmitting}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Buttons */}
                        <div className="flex justify-between gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    form.reset();
                                    onOpenChange?.(false);
                                }}
                                disabled={isSubmitting}
                                className="cursor-pointer"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting || isLoading || !nameValue.trim()}
                                className="gap-2 cursor-pointer"
                            >
                                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                {isEditMode ? (
                                    <>Update Role</>
                                ) : (
                                    <>
                                        <Plus className="h-4 w-4" />
                                        Create Role
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
