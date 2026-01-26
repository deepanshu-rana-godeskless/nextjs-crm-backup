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
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ColorPicker } from "@/components/ui/color-picker";
import { createGroup, updateGroup } from "../../../services";
import { formatHexColor, isValidHexColor } from "../../../lib/groups-utils";
import type { Group, CreateGroupPayload, UpdateGroupPayload } from "../../../types/groups";

// Form validation schema
const formSchema = z.object({
    name: z.string().min(1, "Group name is required").max(100, "Group name must be less than 100 characters"),
    description: z.string().optional().default(""),
    colour: z.string().optional().default("#808080"),
    read_only: z.boolean().optional().default(false),
});

type FormValues = z.infer<typeof formSchema>;

interface AddGroupDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    group?: Group;
    onSuccess?: () => void;
    isLoading?: boolean;
}

export function AddGroupDialog({
    open = false,
    onOpenChange,
    group,
    onSuccess,
    isLoading = false,
}: AddGroupDialogProps) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [selectedColor, setSelectedColor] = React.useState(group?.colour || "#808080");

    const isEditMode = !!group;

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: group?.name || "",
            description: group?.description || "",
            colour: group?.colour || "#808080",
            read_only: group?.read_only ?? false,
        },
    });

    // Update selected color when form value changes
    React.useEffect(() => {
        const colour = form.getValues("colour");
        if (isValidHexColor(colour)) {
            setSelectedColor(formatHexColor(colour));
        }
    }, [form.watch("colour")]);

    // Reset form when dialog opens/closes or group changes
    React.useEffect(() => {
        if (!open) {
            // Dialog closing - reset everything
            form.reset();
            setSelectedColor("#808080");
        } else if (group) {
            // Dialog opening in EDIT mode - populate with group data
            form.reset({
                name: group.name,
                description: group.description || "",
                colour: group.colour || "#808080",
                read_only: group.read_only ?? false,
            });
            setSelectedColor(group.colour || "#808080");
        } else {
            // Dialog opening in ADD mode - reset to defaults
            form.reset({
                name: "",
                description: "",
                colour: "#808080",
                read_only: false,
            });
            setSelectedColor("#808080");
        }
    }, [open, group, form]);

    const onSubmit = async (values: FormValues) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("No access token found");
            return;
        }

        try {
            setIsSubmitting(true);

            if (isEditMode) {
                // UPDATE MODE
                if (!group?.id) {
                    toast.error("Invalid group ID");
                    return;
                }

                const payload: UpdateGroupPayload = {
                    id: group.id,
                    group_id: group.group_id,
                    name: group.name, // Disabled in form
                    source: group.source,
                    is_system_generated: group.is_system_generated,
                    description: values.description,
                    colour: formatHexColor(values.colour),
                    read_only: values.read_only,
                };

                const toastId = toast.loading("Updating group...");
                const response = await updateGroup(token, group.id, payload);

                if (!response.status) {
                    toast.dismiss(toastId);
                    toast.error("Failed to update group");
                    return;
                }

                toast.dismiss(toastId);
                toast.success("Group updated successfully");
            } else {
                // CREATE MODE
                const payload: CreateGroupPayload = {
                    name: values.name,
                    description: values.description || undefined,
                    colour: formatHexColor(values.colour),
                    read_only: values.read_only,
                };

                const toastId = toast.loading("Creating group...");
                const response = await createGroup(token, payload);

                if (!response.status) {
                    toast.dismiss(toastId);
                    toast.error("Failed to create group");
                    return;
                }

                toast.dismiss(toastId);
                toast.success("Group created successfully");
            }

            form.reset();
            setSelectedColor("#808080");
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
                        {isEditMode ? "Edit Group" : "Add New Group"}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update the group details below."
                            : "Create a new group with the details below."}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {/* Group Name */}
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Group Name</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="e.g., Sales Team"
                                            {...field}
                                            disabled={isEditMode || isSubmitting}
                                        />
                                    </FormControl>
                                    {isEditMode && (
                                        <FormDescription>
                                            Group name cannot be changed after creation.
                                        </FormDescription>
                                    )}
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
                                            placeholder="Optional: Describe the purpose of this group..."
                                            className="resize-none h-20"
                                            {...field}
                                            disabled={isEditMode || isSubmitting}
                                        />
                                    </FormControl>
                                    {isEditMode && (
                                        <FormDescription>
                                            Description cannot be changed after creation.
                                        </FormDescription>
                                    )}
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Color Picker */}
                        <FormField
                            control={form.control}
                            name="colour"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Colour</FormLabel>
                                    <div className="flex gap-2 items-center">
                                        <FormControl>
                                            <Input
                                                placeholder="#808080"
                                                {...field}
                                                className="flex-1"
                                                disabled={isSubmitting}
                                                value={selectedColor}
                                                onChange={(e) => {
                                                    const hex = e.target.value;
                                                    setSelectedColor(hex);
                                                    field.onChange(hex);
                                                }}
                                            />
                                        </FormControl>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="w-10 h-10 p-0 cursor-pointer"
                                                    disabled={isSubmitting}
                                                    style={{
                                                        backgroundColor: isValidHexColor(selectedColor)
                                                            ? selectedColor
                                                            : "#808080",
                                                    }}
                                                    title="Click to open color picker"
                                                />
                                            </PopoverTrigger>
                                            <PopoverContent className="w-80">
                                                <ColorPicker
                                                    color={selectedColor}
                                                    onChange={(color) => {
                                                        setSelectedColor(color);
                                                        field.onChange(color);
                                                    }}
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Restricted Access Toggle */}
                        <FormField
                            control={form.control}
                            name="read_only"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                    <div className="space-y-0.5">
                                        <FormLabel>Restricted Access</FormLabel>
                                        <FormDescription>
                                            Prevent modifications to this group.
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            disabled={isSubmitting}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        {/* Buttons */}
                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    form.reset();
                                    setSelectedColor("#808080");
                                    onOpenChange?.(false);
                                }}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting || isLoading || !form.watch("name")}
                                className="gap-2"
                            >
                                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                                {!isEditMode && <Plus className="h-4 w-4" />}
                                {isEditMode ? "Update Group" : "Create Group"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
