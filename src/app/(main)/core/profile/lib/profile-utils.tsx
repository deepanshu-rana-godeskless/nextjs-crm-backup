// Utility to get user profile from cookies/localStorage
export function getUserProfileFromStorage(): any {
    try {
        const userString = localStorage.getItem("user");
        return userString ? JSON.parse(userString) : null;
    } catch {
        return null;
    }
}
