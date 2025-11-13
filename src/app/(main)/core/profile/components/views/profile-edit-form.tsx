import React, { useState } from "react";
import { UserProfileData } from "../../types/profile";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ProfileEditFormProps {
    userData: UserProfileData | null;
    onSave: (data: UserProfileData) => void;
    onCancel: () => void;
}

export function UserProfileEditForm({ userData, onSave, onCancel }: ProfileEditFormProps) {
    const [form, setForm] = useState<UserProfileData>(userData || {
        id: 0,
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        profile_picture: ""
    });

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        onSave(form);
    }

    return (
        <form className="space-y-4 p-4" onSubmit={handleSubmit}>
            <Input name="first_name" value={form.first_name} onChange={handleChange} placeholder="First Name" />
            <Input name="last_name" value={form.last_name} onChange={handleChange} placeholder="Last Name" />
            <Input name="email" value={form.email} onChange={handleChange} placeholder="Email" />
            <Input name="phone_number" value={form.phone_number} onChange={handleChange} placeholder="Phone Number" />
            {/* Add avatar upload and other fields as needed */}
            <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save</Button>
            </div>
        </form>
    );
}
