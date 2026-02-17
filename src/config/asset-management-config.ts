import {
  Package,
  Layers,
  Warehouse,
  Tag,
  FileText,
  Grid3x3,
  Settings,
  BookOpen,
  Zap,
  Truck,
} from "lucide-react";

export type Section = "inventory" | "resources" | "assets-overview" | "guided-setup" | "distribution";
export type InventoryPage = "assets" | "catalog" | "inventory" | "stock" | "type";
export type ResourcesPage = "field" | "inventory" | "resources" | "type" | "warehouse";
export type DistributionPage = "inventory-distribution" | "inventory-map-view";
export type AssetOverviewPage = "overview";
export type GuidedSetupPage = "setup";

export type PageKey = InventoryPage | ResourcesPage | DistributionPage | AssetOverviewPage | GuidedSetupPage;

export interface PageConfig {
  label: string;
  description: string;
  icon?: any;
  action?: {
    label: string;
    icon: any;
  };
}

export interface SectionConfig {
  id: Section;
  label: string;
  icon: any;
  description: string;
  pages: Record<string, PageConfig>;
}

export const ASSET_MANAGEMENT_SECTIONS: Record<Section, SectionConfig> = {
  inventory: {
    id: "inventory",
    label: "Inventory",
    icon: Package,
    description: "Manage inventory items and stock",
    pages: {
      assets: {
        label: "Assets",
        description: "Manage and track your company assets, equipment, and property.",
        icon: Package,
        action: {
          label: "Add Asset",
          icon: Package,
        },
      },
      catalog: {
        label: "Product Catalog",
        description: "Manage your product catalog and inventory items.",
        icon: Layers,
        action: {
          label: "Add Product",
          icon: Layers,
        },
      },
      inventory: {
        label: "Inventory",
        description: "View and manage inventory levels and items.",
        icon: Grid3x3,
        action: {
          label: "Add Item",
          icon: Grid3x3,
        },
      },
      stock: {
        label: "Stock",
        description: "Monitor and manage stock levels across warehouses.",
        icon: Warehouse,
        action: {
          label: "Add Stock",
          icon: Warehouse,
        },
      },
      type: {
        label: "Inventory Type",
        description: "Define and manage different types of inventory items.",
        icon: Tag,
        action: {
          label: "Add Type",
          icon: Tag,
        },
      },
    },
  },
  resources: {
    id: "resources",
    label: "Resources",
    icon: Settings,
    description: "Manage resources and allocations",
    pages: {
      field: {
        label: "Field Resources",
        description: "Manage field-based resources and deployments.",
        icon: FileText,
        action: {
          label: "Add Resource",
          icon: FileText,
        },
      },
      inventory: {
        label: "Inventory Resources",
        description: "Manage resource inventory and allocation.",
        icon: Warehouse,
        action: {
          label: "Add Inventory",
          icon: Warehouse,
        },
      },
      resources: {
        label: "Resources",
        description: "Manage all resources in your organization.",
        icon: Settings,
        action: {
          label: "Add Resource",
          icon: Settings,
        },
      },
      type: {
        label: "Resource Types",
        description: "Define and configure different types of resources in your system.",
        icon: Tag,
        action: {
          label: "Add Type",
          icon: Tag,
        },
      },
      warehouse: {
        label: "Warehouse",
        description: "Manage warehouse locations and resources.",
        icon: Warehouse,
        action: {
          label: "Add Warehouse",
          icon: Warehouse,
        },
      },
    },
  },
  "assets-overview": {
    id: "assets-overview",
    label: "Assets Overview",
    icon: Package,
    description: "Overview of all assets",
    pages: {
      overview: {
        label: "Assets Overview",
        description: "Get a comprehensive overview of all assets in your system.",
        icon: Package,
        action: {
          label: "View Details",
          icon: Package,
        },
      },
    },
  },
  "guided-setup": {
    id: "guided-setup",
    label: "Guided Setup",
    icon: Zap,
    description: "Complete guided setup for asset management",
    pages: {
      setup: {
        label: "Setup",
        description: "Follow the guided setup to configure your asset management system.",
        icon: Zap,
        action: {
          label: "Start Setup",
          icon: Zap,
        },
      },
    },
  },
  distribution: {
    id: "distribution",
    label: "Distribution",
    icon: Truck,
    description: "Manage inventory distribution and logistics",
    pages: {
      "inventory-distribution": {
        label: "Inventory Distribution",
        description: "Manage and track inventory distribution across locations.",
        icon: Truck,
        action: {
          label: "Create Distribution",
          icon: Truck,
        },
      },
      "inventory-map-view": {
        label: "Distribution Map",
        description: "View inventory distribution on an interactive map.",
        icon: FileText,
        action: {
          label: "View Map",
          icon: FileText,
        },
      },
    },
  },
};

export function getSectionConfig(section: Section): SectionConfig {
  return ASSET_MANAGEMENT_SECTIONS[section];
}

export function getPageConfig(section: Section, page: PageKey): PageConfig | null {
  const sectionConfig = ASSET_MANAGEMENT_SECTIONS[section];
  if (!sectionConfig) return null;
  return sectionConfig.pages[page] || null;
}

export function getPageLabel(section: Section, page: PageKey): string {
  const config = getPageConfig(section, page);
  return config?.label || "";
}

export function getPageDescription(section: Section, page: PageKey): string {
  const config = getPageConfig(section, page);
  return config?.description || "";
}

export function getPageIcon(section: Section, page: PageKey): any {
  const config = getPageConfig(section, page);
  return config?.icon || null;
}

export function getPageAction(section: Section, page: PageKey) {
  const config = getPageConfig(section, page);
  return config?.action || null;
}

export function getAllPages(section: Section): PageKey[] {
  const sectionConfig = ASSET_MANAGEMENT_SECTIONS[section];
  if (!sectionConfig) return [];
  return Object.keys(sectionConfig.pages) as PageKey[];
}

export function getSectionPages(section: Section): Array<{ id: PageKey; config: PageConfig }> {
  const sectionConfig = ASSET_MANAGEMENT_SECTIONS[section];
  if (!sectionConfig) return [];
  return Object.entries(sectionConfig.pages).map(([id, config]) => ({
    id: id as PageKey,
    config,
  }));
}
