"use client";

import { useState, useEffect, useCallback } from "react";
import { getUserRole, isWarehouseManager, isAdmin, UserRole } from "@/lib/role-utils";

/**
 * React hook for accessing the current user's role with reactivity.
 * Listens for localStorage changes across tabs and re-renders on role change.
 */
export function useUserRole() {
    const [role, setRole] = useState<string | null>(null);

    const refreshRole = useCallback(() => {
        setRole(getUserRole());
    }, []);

    useEffect(() => {
        // Read role on mount
        refreshRole();

        // Listen for storage events (cross-tab sync)
        const handleStorage = (e: StorageEvent) => {
            if (e.key === "user_role") {
                setRole(e.newValue);
            }
        };

        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, [refreshRole]);

    return {
        role,
        isWarehouseManager: role === UserRole.WAREHOUSE_MANAGER,
        isAdmin: role === UserRole.ADMIN,
        refreshRole,
    };
}
