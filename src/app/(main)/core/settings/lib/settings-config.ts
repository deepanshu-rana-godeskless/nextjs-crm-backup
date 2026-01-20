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

export interface SettingsItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  comingSoon?: boolean;
  featured?: boolean;
}

export interface SettingsSection {
  id: string;
  title: string;
  description: string;
  items: string[];
}

export const SETTINGS_CATEGORIES = {
  // General Settings
  'mobile-configuration': {
    id: 'mobile-configuration',
    title: 'Mobile Configuration',
    description: 'Configure mobile application settings and preferences',
    icon: Smartphone,
  },
  'server-configuration': {
    id: 'server-configuration',
    title: 'Server Configuration',
    description: 'Configure server settings and system parameters',
    icon: Server,
  },
  'profile-settings': {
    id: 'profile-settings',
    title: 'Profile Settings',
    description: 'Manage user profile and account settings',
    icon: User,
  },
  'end-user-license-agreement': {
    id: 'end-user-license-agreement',
    title: 'End User License Agreement',
    description: 'View and manage EULA and legal agreements',
    icon: FileText,
  },
  'knowledge-base': {
    id: 'knowledge-base',
    title: 'Knowledge Base',
    description: 'Manage knowledge base articles and documentation',
    icon: BookOpen,
  },
  'quick-responses': {
    id: 'quick-responses',
    title: 'Quick Responses',
    description: 'Configure quick response templates and messages',
    icon: MessageSquare,
  },
  'customize-auto-responses': {
    id: 'customize-auto-responses',
    title: 'Customize Auto Responses',
    description: 'Set up automated response messages and workflows',
    icon: Bot,
  },
  'notifications': {
    id: 'notifications',
    title: 'Notifications',
    description: 'Configure notification settings and preferences',
    icon: Bell,
  },
  'white-label': {
    id: 'white-label',
    title: 'White Label',
    description: 'Customize branding and white-label settings',
    icon: Palette,
  },
  'payment-settings': {
    id: 'payment-settings',
    title: 'Payment Settings',
    description: 'Configure payment methods and billing settings',
    icon: CreditCard,
  },

  // User Management
  'requestors': {
    id: 'requestors',
    title: 'Requestors',
    description: 'Manage requestor accounts and permissions',
    icon: Users,
  },
  'agents': {
    id: 'agents',
    title: 'Agents',
    description: 'Manage agent accounts and assignments',
    icon: UserCheck,
  },
  'groups': {
    id: 'groups',
    title: 'Groups',
    description: 'Create and manage user groups and teams',
    icon: Users,
  },
  'roles': {
    id: 'roles',
    title: 'Roles',
    description: 'Define roles and permission levels',
    icon: Shield,
  },
  'skills': {
    id: 'skills',
    title: 'Skills',
    description: 'Manage skills and competency tracking',
    icon: Target,
  },

  // Service Catalog
  'service-catalog': {
    id: 'service-catalog',
    title: 'Service Catalog',
    description: 'Manage service offerings and catalog items',
    icon: Briefcase,
  },
  'service-tasks': {
    id: 'service-tasks',
    title: 'Service Tasks',
    description: 'Configure service tasks and workflows',
    icon: ClipboardList,
  },
  'checklists': {
    id: 'checklists',
    title: 'Checklists',
    description: 'Create and manage task checklists',
    icon: CheckSquare,
  },

  // Inventory Management
  'inventory-type': {
    id: 'inventory-type',
    title: 'Inventory Type',
    description: 'Define inventory categories and types',
    icon: Package,
  },
  'inventory': {
    id: 'inventory',
    title: 'Inventory',
    description: 'Manage inventory items and stock levels',
    icon: Archive,
  },
  'assets': {
    id: 'assets',
    title: 'Assets',
    description: 'Manage company assets and equipment',
    icon: Building,
    featured: false,
  },
  'stock': {
    id: 'stock',
    title: 'Stock',
    description: 'Monitor stock levels and inventory status',
    icon: Package,
  },
  'resource-types': {
    id: 'resource-types',
    title: 'Resource Types',
    description: 'Define different types of resources',
    icon: Target,
  },
  'resources': {
    id: 'resources',
    title: 'Resources',
    description: 'Manage company resources and allocations',
    icon: Briefcase,
  },
  'field-resource': {
    id: 'field-resource',
    title: 'Field Resource',
    description: 'Manage field-specific resources and equipment',
    icon: Truck,
  },
  'warehouse-mapping': {
    id: 'warehouse-mapping',
    title: 'Warehouse Mapping',
    description: 'Configure warehouse locations and mapping',
    icon: MapPin,
  },
  'resource-inventory': {
    id: 'resource-inventory',
    title: 'Resource Inventory',
    description: 'Track resource inventory and availability',
    icon: BarChart3,
  },
  'locations': {
    id: 'locations',
    title: 'Locations',
    description: 'Manage service locations and addresses',
    icon: MapPin,
  },
  'inventory-distribution': {
    id: 'inventory-distribution',
    title: 'Inventory Distribution',
    description: 'Configure inventory distribution workflows',
    icon: Truck,
  },
  'product-catalog': {
    id: 'product-catalog',
    title: 'Product Catalog',
    description: 'Manage product catalog and offerings',
    icon: Package,
  },
  'inventory-map-view': {
    id: 'inventory-map-view',
    title: 'Inventory Map View',
    description: 'View inventory distribution on interactive maps',
    icon: Map,
  },
} as const;

export const SETTINGS_SECTIONS: Record<string, SettingsSection> = {
  'general-settings': {
    id: 'general-settings',
    title: 'General Settings',
    description: 'Configure the basic settings that are necessary for your service desk',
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

export function getCrmType(): string | undefined {
    if (typeof window === "undefined") return;

    try {
        return JSON.parse(localStorage.getItem("client_info") || "{}")?.crm_type;
    } catch {
        return undefined;
    }
}