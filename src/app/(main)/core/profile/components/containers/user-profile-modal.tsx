import React, { useState } from "react";
import { UserProfileView } from "../views/profile-view";
import { UserProfileEditForm } from "../views/profile-edit-form";
import { UserProfileData } from "../../types/profile";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface UserProfileModalProps {
    isOpen: boolean;
    mode: "view" | "edit";
    userData: UserProfileData | null;
    onClose: () => void;
    onSave?: (data: UserProfileData) => void;
}

export function UserProfileModal({ isOpen, mode, userData, onClose, onSave }: UserProfileModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                {mode === "view" ? (
                    <UserProfileView userData={userData} />
                ) : (
                    <UserProfileEditForm userData={userData} onSave={onSave ?? (() => { })} onCancel={onClose} />
                )}
            </DialogContent>
        </Dialog>
    );
}
