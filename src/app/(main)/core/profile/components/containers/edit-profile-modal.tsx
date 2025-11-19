import React from "react";
import { UserProfileEditForm } from "../views/profile-edit-form";
import { UserProfileData } from "../../types/profile";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface EditProfileModalProps {
    isOpen: boolean;
    userData: UserProfileData | null;
    onClose: () => void;
    onSave: (data: UserProfileData) => void;
}

export function EditProfileModal({ isOpen, userData, onClose, onSave }: EditProfileModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <UserProfileEditForm userData={userData} onSave={onSave} onCancel={onClose} />
            </DialogContent>
        </Dialog>
    );
}
