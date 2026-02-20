// Role utility functions for managing user roles across the application

export enum UserRole {
    ADMIN = "Admin",
    WAREHOUSE_MANAGER = "Warehouse Manager",
    AGENT = "Agent",
    DISPATCHER = "Dispatcher",
}

// Key used to store the user role in localStorage
const USER_ROLE_KEY = "user_role";

/**
 * Store the user role in localStorage (extracted from agent_info.role)
 */
export function storeUserRole(role: string): void {
    localStorage.setItem(USER_ROLE_KEY, role);
}

/**
 * Get the user role from localStorage
 */
export function getUserRole(): string | null {
    return localStorage.getItem(USER_ROLE_KEY);
}

/**
 * Clear the stored user role from localStorage
 */
export function clearUserRole(): void {
    localStorage.removeItem(USER_ROLE_KEY);
}

/**
 * Check if the current user is a Warehouse Manager
 */
export function isWarehouseManager(): boolean {
    return getUserRole() === UserRole.WAREHOUSE_MANAGER;
}

/**
 * Check if the current user is an Admin
 */
export function isAdmin(): boolean {
    return getUserRole() === UserRole.ADMIN;
}

/**
 * Extract the role from the login API response personal_info.agent_info.role
 */
export function extractRoleFromLoginData(loginData: any): string {
    return loginData?.personal_info?.agent_info?.role ?? loginData?.personal_info?.role ?? "";
}

/**
 * Get the default dashboard route based on user role
 */
export function getDefaultDashboardRoute(): string {
    if (isWarehouseManager()) {
        return "/core/warehousemanager-dashboard";
    }
    return "/core/dashboard";
}
