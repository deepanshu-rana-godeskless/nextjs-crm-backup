import { UserProfileData } from "../types/profile";

export async function getUserProfile(token: string): Promise<UserProfileData> {
    // Replace with real API call
    const res = await fetch(`/api/user/profile/`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
}

export async function updateUserProfile(token: string, data: UserProfileData): Promise<UserProfileData> {
    // Replace with real API call
    const res = await fetch(`/api/user/profile/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
    });
    return res.json();
}
