"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import Image from "next/image";
import { toastError, toastSuccess } from "@/components/ui/sonner";
import { patchUserProfile, uploadAttachment } from "../../../services";

interface Props {
    token: string;
    open: boolean;
    previewUrl: string | null;
    selectedFile: File | null;
    onUploadSuccess: (imageDetails: Object) => void;
    onClose: () => void;
}


export function PreviewProfileDialog({
    token,
    open,
    previewUrl,
    selectedFile,
    onUploadSuccess,
    onClose
}: Props) {
    const [uploading, setUploading] = useState(false);

    const handleUpload = async () => {
        setUploading(true);
        try {
            const uploadRes = await uploadAttachment(token ?? "", selectedFile);
            if (uploadRes.status && uploadRes.data) {
                const profilePic = uploadRes.data?.[0];
                const payload: any = {
                    profile_id: profilePic.id
                }
                const updateResp = await patchUserProfile(token ?? "", payload);
                if (updateResp.status && updateResp.data) {
                    onUploadSuccess(profilePic);
                    toastSuccess("Profile picture changed successfully");
                } else {
                    toastError('Failed to change profile picture.');
                }
            } else {
                toastError('Failed to change profile picture.');
            }
        } catch (error) {
            toastError('Failed to change profile picture.');
        } finally {
            setUploading(false);
        }
    }

    const handleClose = () => {
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <span className="text-base sm:text-lg font-semibold">
                                Preview Profile Photo
                            </span>
                        </div>
                    </DialogTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4 cursor-pointer"
                        onClick={handleClose}
                    >✕</Button>
                </DialogHeader>
                {/* BODY */}
                {previewUrl && (
                    <div className="flex justify-center py-4">
                        <Image
                            src={previewUrl}
                            alt="Profile preview"
                            width={200}
                            height={200}
                            className="rounded-full object-cover"
                        />
                    </div>
                )}

                {/* FOOTER */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button className="cursor-pointer" variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button className="cursor-pointer" disabled={uploading} onClick={handleUpload}>
                        {uploading ? 'Uploading...' : 'Upload'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}