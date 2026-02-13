import {
  Settings,
  Smartphone,
  Server,
  User,
  FileText,
  BookOpen,
  MessageSquare,
  Bot,
  Bell,
  Palette,
  CreditCard,
  Users,
  UserCheck,
  Shield,
  Target,
  Briefcase,
  ClipboardList,
  CheckSquare,
  Package,
  Archive,
  Building,
  Truck,
  MapPin,
  BarChart3,
  Map,
  type LucideIcon,
} from "lucide-react";
import { getPreferenceCookie } from "@/lib/preference-cookies";


interface PersonalInfo {
  is_staff?: boolean;
  is_superuser?: boolean;
  agent_info?: {
    role?: string;
  };
}

interface ClientInfo {
  subdomain?: string;
}

interface PlansFeatures {
  quick_response?: number;
  service_catalog?: {
    service_catalog?: number;
  };
  asset_mgmt?: {
    inventory_management?: number;
  };
}

export interface SettingsItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  comingSoon?: boolean;
  featured?: boolean;
  isVisible?: () => boolean; // Function to determine visibility based on conditions
}

// ============================================================================
// HELPER FUNCTIONS FOR VISIBILITY CONDITIONS
// ============================================================================

/**
 * Parse JSON safely from cookies
 */
function parseCookieJSON<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const value = getPreferenceCookie(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch {
    return defaultValue;
  }
}

/**
 * Get personal info from cookies
 */
function getPersonalInfo(): PersonalInfo {
  return parseCookieJSON("personal_info", {});
}

/**
 * Get client info from cookies
 */
function getClientInfo(): ClientInfo {
  return parseCookieJSON("clientInfo", {});
}

/**
 * Get plans features from cookies
 */
function getPlansFeatures(): PlansFeatures {
  return parseCookieJSON("plansFeature", {});
}

/**
 * Check if user is staff or admin
 */
function isStaffOrAdmin(): boolean {
  const personalInfo = getPersonalInfo();
  return (
    personalInfo.is_staff === true ||
    personalInfo.agent_info?.role === "Admin"
  );
}

/**
 * Check if user is superuser
 */
function isSuperUser(): boolean {
  const personalInfo = getPersonalInfo();
  return personalInfo.is_superuser === true;
}

/**
 * Check if subdomain is not 'lorenzettirdqa'
 */
function isNotLorenzettirdqa(): boolean {
  const clientInfo = getClientInfo();
  return clientInfo.subdomain !== "lorenzettirdqa";
}

/**
 * Check if user is staff AND subdomain is not lorenzettirdqa
 */
function isStaffAndNotLorenzettirdqa(): boolean {
  const personalInfo = getPersonalInfo();
  return (
    personalInfo.is_staff === true && isNotLorenzettirdqa()
  );
}

/**
 * Check if feature is enabled based on feature flags
 */
function isFeatureEnabled(featureValue: number | undefined): boolean {
  return featureValue === 1;
}

/**
 * Get CSR/CSS CRM flag from cookies
 */
function getCssCrmFlag(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const value = getPreferenceCookie("cssCrm");
    return value === "true" || value === "1";
  } catch {
    return false;
  }
}

/**
 * Get white-label related flags from cookies
 */
function getWhiteLabelFlags(): {
  snaphelpWhitelabel: boolean;
  trackhelpGreylabel: boolean;
  adminGreylabel: boolean;
} {
  if (typeof window === "undefined") {
    return {
      snaphelpWhitelabel: false,
      trackhelpGreylabel: false,
      adminGreylabel: false,
    };
  }
  try {
    return {
      snaphelpWhitelabel: getPreferenceCookie("snaphelpWhitelabel") === "true",
      trackhelpGreylabel: getPreferenceCookie("trackhelpGreylabel") === "true",
      adminGreylabel: getPreferenceCookie("adminGreylabel") === "true",
    };
  } catch {
    return {
      snaphelpWhitelabel: false,
      trackhelpGreylabel: false,
      adminGreylabel: false,
    };
  }
}

/**
 * Check if payment flow config is enabled
 */
function isPaymentFlowConfigEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const value = getPreferenceCookie("payment_flow_config");
    return value === "true" || value === "1";
  } catch {
    return false;
  }
}

export interface SettingsSection {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  items: string[];
}

export const SETTINGS_CATEGORIES = {
  // General Settings
  'mobile-configuration': {
    id: 'mobile-configuration',
    title: 'Mobile Configuration',
    description: 'Configure mobile application settings and preferences',
    icon: Smartphone,
    isVisible: () => isStaffAndNotLorenzettirdqa() || isStaffOrAdmin(),
  },
  'server-configuration': {
    id: 'server-configuration',
    title: 'Server Configuration',
    description: 'Configure server settings and system parameters',
    icon: Server,
    isVisible: () => isStaffAndNotLorenzettirdqa() || isStaffOrAdmin(),
  },
  'profile-settings': {
    id: 'profile-settings',
    title: 'Profile Settings',
    description: 'Manage user profile and account settings',
    icon: User,
    isVisible: () => true, // Always visible
  },
  'end-user-license-agreement': {
    id: 'end-user-license-agreement',
    title: 'End User License Agreement',
    description: 'View and manage EULA and legal agreements',
    icon: FileText,
    isVisible: () => isStaffOrAdmin(),
  },
  'knowledge-base': {
    id: 'knowledge-base',
    title: 'Knowledge Base',
    description: 'Manage knowledge base articles and documentation',
    icon: BookOpen,
    isVisible: () => isStaffOrAdmin(),
  },
  'quick-responses': {
    id: 'quick-responses',
    title: 'Quick Responses',
    description: 'Configure quick response templates and messages',
    icon: MessageSquare,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return (
        isFeatureEnabled(plansFeatures.quick_response) &&
        (isStaffOrAdmin())
      );
    },
  },
  'customize-auto-responses': {
    id: 'customize-auto-responses',
    title: 'Customize Auto Responses',
    description: 'Set up automated response messages and workflows',
    icon: Bot,
    isVisible: () => isStaffOrAdmin(),
  },
  'notifications': {
    id: 'notifications',
    title: 'Notifications',
    description: 'Configure notification settings and preferences',
    icon: Bell,
    isVisible: () => {
      const cssCrm = getCssCrmFlag();
      return !cssCrm && isStaffOrAdmin();
    },
  },
  'white-label': {
    id: 'white-label',
    title: 'White Label',
    description: 'Customize branding and white-label settings',
    icon: Palette,
    isVisible: () => {
      const { snaphelpWhitelabel, trackhelpGreylabel, adminGreylabel } =
        getWhiteLabelFlags();
      return (
        isStaffOrAdmin() &&
        (snaphelpWhitelabel || trackhelpGreylabel || adminGreylabel)
      );
    },
  },
  'payment-settings': {
    id: 'payment-settings',
    title: 'Payment Settings',
    description: 'Configure payment methods and billing settings',
    icon: CreditCard,
    isVisible: () => {
      const crmType = getCrmType();
      const isGoDeskless = crmType === "GoDeskless";
      return (
        isSuperUser() &&
        isPaymentFlowConfigEnabled() &&
        isGoDeskless
        );
    },
  },

  // User Management
  'requestors': {
    id: 'requestors',
    title: 'Requestors',
    description: 'Manage requestor accounts and permissions',
    icon: Users,
    isVisible: () => isStaffOrAdmin(),
  },
  'agents': {
    id: 'agents',
    title: 'Agents',
    description: 'Manage agent accounts and assignments',
    icon: UserCheck,
    isVisible: () => isStaffOrAdmin(),
  },
  'groups': {
    id: 'groups',
    title: 'Groups',
    description: 'Create and manage user groups and teams',
    icon: Users,
    isVisible: () => isStaffOrAdmin(),
  },
  'roles': {
    id: 'roles',
    title: 'Roles',
    description: 'Define roles and permission levels',
    icon: Shield,
    isVisible: () => isStaffOrAdmin(),
  },
  'skills': {
    id: 'skills',
    title: 'Skills',
    description: 'Manage skills and competency tracking',
    icon: Target,
    isVisible: () => isStaffOrAdmin(),
  },

  // Service Catalog
  'service-catalog': {
    id: 'service-catalog',
    title: 'Service Catalog',
    description: 'Manage service offerings and catalog items',
    icon: Briefcase,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
       return isFeatureEnabled(plansFeatures.service_catalog?.service_catalog);
    },
  },
  'service-tasks': {
    id: 'service-tasks',
    title: 'Service Tasks',
    description: 'Configure service tasks and workflows',
    icon: ClipboardList,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
       return isFeatureEnabled(plansFeatures.service_catalog?.service_catalog);
    },
  },
  'checklists': {
    id: 'checklists',
    title: 'Checklists',
    description: 'Create and manage task checklists',
    icon: CheckSquare,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
       return isFeatureEnabled(plansFeatures.service_catalog?.service_catalog);
    },
  },

  // Inventory Management
  'inventory-type': {
    id: 'inventory-type',
    title: 'Inventory Type',
    description: 'Define inventory categories and types',
    icon: Package,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'inventory': {
    id: 'inventory',
    title: 'Inventory',
    description: 'Manage inventory items and stock levels',
    icon: Archive,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'assets': {
    id: 'assets',
    title: 'Assets',
    description: 'Manage company assets and equipment',
    icon: Building,
    featured: false,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'stock': {
    id: 'stock',
    title: 'Stock',
    description: 'Monitor stock levels and inventory status',
    icon: Package,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'resource-types': {
    id: 'resource-types',
    title: 'Resource Types',
    description: 'Define different types of resources',
    icon: Target,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'resources': {
    id: 'resources',
    title: 'Resources',
    description: 'Manage company resources and allocations',
    icon: Briefcase,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'field-resource': {
    id: 'field-resource',
    title: 'Field Resource',
    description: 'Manage field-specific resources and equipment',
    icon: Truck,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'warehouse-mapping': {
    id: 'warehouse-mapping',
    title: 'Warehouse Mapping',
    description: 'Configure warehouse locations and mapping',
    icon: MapPin,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'resource-inventory': {
    id: 'resource-inventory',
    title: 'Resource Inventory',
    description: 'Track resource inventory and availability',
    icon: BarChart3,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'locations': {
    id: 'locations',
    title: 'Locations',
    description: 'Manage service locations and addresses',
    icon: MapPin,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'inventory-distribution': {
    id: 'inventory-distribution',
    title: 'Inventory Distribution',
    description: 'Configure inventory distribution workflows',
    icon: Truck,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'product-catalog': {
    id: 'product-catalog',
    title: 'Product Catalog',
    description: 'Manage product catalog and offerings',
    icon: Package,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
  'inventory-map-view': {
    id: 'inventory-map-view',
    title: 'Inventory Map View',
    description: 'View inventory distribution on interactive maps',
    icon: Map,
    isVisible: () => {
      const plansFeatures = getPlansFeatures();
      return isFeatureEnabled(plansFeatures.asset_mgmt?.inventory_management);
    },
  },
} as const;

export const SETTINGS_SECTIONS: Record<string, SettingsSection> = {
  'general-settings': {
    id: 'general-settings',
    title: 'General Settings',
    description: 'Configure the basic settings that are necessary for your service desk',
    icon: Settings,
    items: [
      'mobile-configuration',
      'server-configuration',
      'profile-settings',
      'end-user-license-agreement',
      'knowledge-base',
      'quick-responses',
      'customize-auto-responses',
      'notifications',
      'white-label',
      'payment-settings',
    ],
  },
  'user-management': {
    id: 'user-management',
    title: 'User Management',
    description: 'Manage users, roles, and permissions across your organization',
    icon: Users,
    items: [
      'requestors',
      'agents',
      'groups',
      'roles',
      'skills',
    ],
  },
  'service-catalog': {
    id: 'service-catalog',
    title: 'Service Catalog',
    description: 'Configure service offerings, tasks, and operational workflows',
    icon: Briefcase,
    items: [
      'service-catalog',
      'service-tasks',
      'checklists',
    ],
  },
  'inventory-management': {
    id: 'inventory-management',
    title: 'Inventory Management',
    description: 'Manage inventory, assets, resources, and warehouse operations',
    icon: Package,
    items: [
      'inventory-type',
      'inventory',
      'assets',
      'stock',
      'resource-types',
      'resources',
      'field-resource',
      'warehouse-mapping',
      'resource-inventory',
      'locations',
      'inventory-distribution',
      'product-catalog',
      'inventory-map-view',
    ],
  },
};

export type SettingsCategory = keyof typeof SETTINGS_CATEGORIES;
export type SettingsSectionKey = keyof typeof SETTINGS_SECTIONS;

// ============================================================================
// UTILITY FUNCTIONS FOR FILTERING AND RETRIEVING SETTINGS
// ============================================================================

/**
 * Get visible categories for a specific section
 * Filters out categories that are not visible based on user permissions and feature flags
 */
export function getVisibleCategoriesForSection(
  sectionKey: SettingsSectionKey
): SettingsItem[] {
  const section = SETTINGS_SECTIONS[sectionKey];
  if (!section) return [];

  return section.items
    .map((categoryId) => SETTINGS_CATEGORIES[categoryId as SettingsCategory])
    .filter((category) => {
      // If no isVisible function is defined, show by default
      if (!category.isVisible) return true;
      try {
        return category.isVisible();
      } catch {
        // If there's an error checking visibility, hide the item for safety
        console.warn(
          `Error checking visibility for category: ${category.id}`,
          "Defaulting to hidden"
        );
        return false;
      }
    });
}

/**
 * Check if a specific category should be visible
 */
export function isCategoryVisible(categoryId: SettingsCategory): boolean {
  const category = SETTINGS_CATEGORIES[categoryId];
  if (!category) return false;

  if (!category.isVisible) return true;
  try {
    return category.isVisible();
  } catch {
    console.warn(
      `Error checking visibility for category: ${categoryId}`,
      "Defaulting to hidden"
    );
    return false;
  }
}

/**
 * Get all visible settings across all sections
 */
export function getAllVisibleSettings(): Record<
  SettingsSectionKey,
  SettingsItem[]
> {
  const result: Record<SettingsSectionKey, SettingsItem[]> = {};

  const sectionKeys = Object.keys(SETTINGS_SECTIONS) as SettingsSectionKey[];
  for (const sectionKey of sectionKeys) {
    result[sectionKey] = getVisibleCategoriesForSection(sectionKey);
  }

  return result;
}

export function getCrmType(): string | undefined {
    if (typeof window === "undefined") return;

    try {
        return JSON.parse(localStorage.getItem("client_info") || "{}")?.crm_type;
    } catch {
        return undefined;
    }
}

/**
 * Find which section a category belongs to
 * Returns the section key and section config, or null if not found
 */
export function getSectionForCategory(
  categoryId: string
): { sectionKey: SettingsSectionKey; section: SettingsSection } | null {
  const sectionKeys = Object.keys(SETTINGS_SECTIONS) as SettingsSectionKey[];
  for (const sectionKey of sectionKeys) {
    const section = SETTINGS_SECTIONS[sectionKey];
    if (section.items.includes(categoryId)) {
      return { sectionKey, section };
    }
  }
  return null;
}