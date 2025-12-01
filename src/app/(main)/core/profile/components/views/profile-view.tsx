import React from "react";
import { UserProfileData } from "../../types/profile";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export function UserProfileView({ userData }: { userData: UserProfileData | null }) {
    if (!userData) return null;
    return (
        <div className="flex flex-col items-center gap-4 p-4">
            <Avatar className="size-16">
                <AvatarImage src={userData.profile_picture || undefined} alt={userData.first_name} />
                <AvatarFallback>{userData.first_name?.[0] || "U"}</AvatarFallback>
            </Avatar>
            <div className="text-center">
                <div className="font-bold text-lg">{userData.first_name} {userData.last_name}</div>
                <div className="text-sm text-muted-foreground">{userData.email}</div>
                <div className="text-sm">{userData.phone_number}</div>
            </div>
        </div>
    );
}
