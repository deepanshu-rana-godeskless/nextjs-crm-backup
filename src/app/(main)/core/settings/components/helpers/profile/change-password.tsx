"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toastSuccess } from "@/components/ui/sonner";
import { changePassword } from "../../../services";
type ChangePasswordValues = z.infer<typeof changePasswordSchema>

interface Props {
    token: string;
    open: boolean;
    onClose: () => void;
}

const passwordSchema = z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(15, "Password must be at most 15 characters")

export const changePasswordSchema = z
    .object({
        current_password: z.string().min(1, "Current password is required"),
        new_password: passwordSchema,
        confirm_new_password: z.string()
    })
    .superRefine((data, ctx) => {
        if (data.new_password === data.current_password) {
            ctx.addIssue({
                path: ["new_password"],
                message: "New password must be different from current password",
                code: z.ZodIssueCode.custom
            })
        }

        if (data.confirm_new_password !== data.new_password) {
            ctx.addIssue({
                path: ["confirm_new_password"],
                message: "Passwords do not match",
                code: z.ZodIssueCode.custom
            })
        }
    })


export function ChangePasswordDialog({
    token,
    open,
    onClose
}: Props) {
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [updating, setUpdating] = useState(false);

    const form = useForm({
        resolver: zodResolver(changePasswordSchema),
        mode: "onChange",
        defaultValues: {
            current_password: "",
            new_password: "",
            confirm_new_password: "",
        }
    });

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = form;

    const updatePassword = async (data: ChangePasswordValues) => {
        setUpdating(true);
        try {
            await changePassword(token ?? "", data);
            toastSuccess("Password changed successfully");
        } finally {
            setUpdating(false);
        }
    }

    const handleClose = () => {
        form.reset(
            {
                current_password: "",
                new_password: "",
                confirm_new_password: "",
            },
            {
                keepErrors: false,
                keepDirty: false,
                keepTouched: false,
            }
        )
        onClose();
    };

    // useEffect(() => {
    //     if (open) {
    //         setName(initialData?.name ?? "");
    //         setTags(initialData?.tags ?? "");
    //         setCost(initialData?.cost ?? "")
    //         setFormLink(initialData?.form_link ?? "")
    //         setId(initialData?.id ?? "")
    //     }
    // }, [open, initialData]);

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <span className="text-base sm:text-lg font-semibold">
                                Change Password
                            </span>
                        </div>
                    </DialogTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={handleClose}
                    >
                        ✕
                    </Button>
                </DialogHeader>
                {/* BODY */}
                <form onSubmit={handleSubmit(updatePassword)} className="flex flex-col gap-6 px-6">
                    <div className="space-y-2">
                        <Label>Current Password</Label>
                        <div className="relative">
                            <Input
                                type={showCurrent ? "text" : "password"}
                                placeholder="Enter current password"
                                {...register("current_password")}
                            />

                            <button
                                type="button"
                                onClick={() => setShowCurrent(!showCurrent)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            >
                                {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        {errors.current_password && (
                            <p className="text-sm text-destructive">
                                {errors.current_password.message}
                            </p>
                        )}
                    </div>

                    {/* New Password */}
                    <div className="space-y-2">
                        <Label>New Password</Label>

                        <div className="relative">
                            <Input
                                type={showNew ? "text" : "password"}
                                placeholder="Enter new password"
                                {...register("new_password")}
                            />

                            <button
                                type="button"
                                onClick={() => setShowNew(!showNew)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            >
                                {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        {errors.new_password && (
                            <p className="text-sm text-destructive">
                                {errors.new_password.message}
                            </p>
                        )}
                    </div>


                    {/* Confirm Password */}
                    <div className="space-y-2">
                        <Label>Confirm New Password</Label>

                        <div className="relative">
                            <Input
                                type={showConfirm ? "text" : "password"}
                                placeholder="Confirm new password"
                                {...register("confirm_new_password")}
                            />

                            <button
                                type="button"
                                onClick={() => setShowConfirm(!showConfirm)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            >
                                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        {errors.confirm_new_password && (
                            <p className="text-sm text-destructive">
                                {errors.confirm_new_password.message}
                            </p>
                        )}
                    </div>
                    {/* FOOTER */}
                    <div className="flex justify-end gap-3 px-6 py-4 border-t">
                        <Button variant="outline" onClick={handleClose}>
                            Cancel
                        </Button>
                        <Button
                            disabled={updating || !form.formState.isValid}
                            type="submit"
                        >
                            {updating ? 'Updating...' : 'Update Password'}
                        </Button>
                    </div>
                </form>

            </DialogContent>
        </Dialog>
    );
}