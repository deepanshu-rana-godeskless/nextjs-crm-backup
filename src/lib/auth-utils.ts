// Auth utility functions for managing api authentication state

import { clearUserRole, getUserRole, isWarehouseManager, isAdmin, getDefaultDashboardRoute } from "./role-utils";

export const authUtils = {
    // Get token from localStorage
    getToken: () => localStorage.getItem("token"),

    // Get user data from localStorage
    getUser: () => {
        const userStr = localStorage.getItem("user");
        return userStr ? JSON.parse(userStr) : null;
    },

    // Check if user is authenticated
    isAuthenticated: () => !!localStorage.getItem("token"),

    // Get user role
    getUserRole,

    // Check if user is a warehouse manager
    isWarehouseManager,

    // Check if user is admin
    isAdmin,

    // Get the default dashboard route for the current user
    getDefaultDashboardRoute,

    // Clear all auth data (token, user, role)
    clearAuth: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        clearUserRole();
    },
};