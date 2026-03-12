import {
  ShoppingBag,
  Forklift,
  Mail,
  MessageSquare,
  Calendar,
  Kanban,
  ReceiptText,
  Users,
  Lock,
  Fingerprint,
  SquareArrowUpRight,
  LayoutDashboard,
  ChartBar,
  Banknote,
  Gauge,
  GraduationCap,
  Ticket,
  type LucideIcon,
  Cog,
  Settings,
  SlidersHorizontal,
  Briefcase,
  Package,
  CalendarDays,
  FileChartColumnIncreasing,
  Navigation,
  ChartSpline,
  PanelsTopLeft,
  WandSparkles,
  BaggageClaim,
  Truck,
  Store,
  Boxes,
  Warehouse,
} from "lucide-react";

import { UserRole } from "@/lib/role-utils";

export interface NavSubItem {
  title: string;
  url?: string;
  icon?: LucideIcon;
  children?: NavSubItem[];
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavMainItem {
  title: string;
  url?: string;
  icon?: LucideIcon;
  subItems?: NavSubItem[];
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

// Title values are translation keys resolved via useTranslations("sidebar") in nav-main.tsx
export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "dashboards",
    items: [
      {
        title: "dashboard",
        url: "/core/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "tickets",
        url: "/core/tickets",
        icon: Ticket,
      },
      {
        title: "calendar",
        url: "/core/calendar",
        icon: CalendarDays,
      },
      {
        title: "tracking",
        url: "/core/tracking",
        icon: Navigation,

      },
      {
        title: "reports",
        url: "/core/reports",
        icon: FileChartColumnIncreasing,
      },
    ],
  },
  {
    id: 2,
    label: "adminSettings",
    items: [
      {
        title: "generalSettings",
        url: "/core/settings?scrollTo=general-settings",
        icon: SlidersHorizontal,
      },
      {
        title: "userManagement",
        url: "/core/settings?scrollTo=user-management",
        icon: Users,
      },
      {
        title: "serviceCatalog",
        url: "/core/settings?scrollTo=service-catalog",
        icon: Briefcase,
      },
    ],
  },
  {
    id: 3,
    label: "assetManagement",
    items: [
      {
        title: "assetsOverview",
        url: "/core/assets-overview",
        icon: Package,
      },
      {
        title: "guidedSetup",
        url: "/core/guided-setup",
        icon: WandSparkles,
      },
      {
        title: "inventory",
        icon: Boxes,
        subItems: [
          { title: "inventoryType", url: "/core/inventory/type" },
          { title: "productCatalog", url: "/core/inventory/catalog" },
          { title: "inventory", url: "/core/inventory/inventory" },
          { title: "assets", url: "/core/inventory/assets" },
          { title: "stock", url: "/core/inventory/stock" },
        ],
      },
      {
        title: "resource",
        icon: Store,
        subItems: [
          { title: "resourceType", url: "/core/resources/type" },
          { title: "resources", url: "/core/resources/resources" },
          { title: "fieldResources", url: "/core/resources/field" },
          { title: "warehouseMapping", url: "/core/resources/warehouse" },
          { title: "resourceInventory", url: "/core/resources/inventory" },
        ],
      },
      {
        title: "distribution",
        icon: Truck,
        subItems: [
          { title: "inventoryDistribution", url: "/core/distribution/inventory" },
          { title: "inventoryMapView", url: "/core/distribution/map" },
        ],
      },
    ],
  },
];

/**
 * Sidebar items specific to the Warehouse Manager role.
 * Warehouse Managers see: Dashboard, My Warehouses, and Asset Management.
 * They do NOT see the default Dashboards group or Admin Settings.
 */
export const warehouseManagerSidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "dashboards",
    items: [
      {
        title: "dashboard",
        url: "/core/warehousemanager-dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "myWarehouses",
        url: "/core/warehousemanager-mywarehouses",
        icon: Warehouse,
      },
    ],
  },
  {
    id: 3,
    label: "assetManagement",
    items: [
      {
        title: "assetsOverview",
        url: "/core/assets-overview",
        icon: Package,
      },
      {
        title: "guidedSetup",
        url: "/core/guided-setup",
        icon: WandSparkles,
      },
      {
        title: "inventory",
        icon: Boxes,
        subItems: [
          { title: "inventoryType", url: "/core/inventory/type" },
          { title: "productCatalog", url: "/core/inventory/catalog" },
          { title: "inventory", url: "/core/inventory/inventory" },
          { title: "assets", url: "/core/inventory/assets" },
          { title: "stock", url: "/core/inventory/stock" },
        ],
      },
      {
        title: "resource",
        icon: Store,
        subItems: [
          { title: "resourceType", url: "/core/resources/type" },
          { title: "resources", url: "/core/resources/resources" },
          { title: "fieldResources", url: "/core/resources/field" },
          { title: "warehouseMapping", url: "/core/resources/warehouse" },
          { title: "resourceInventory", url: "/core/resources/inventory" },
        ],
      },
      {
        title: "distribution",
        icon: Truck,
        subItems: [
          { title: "inventoryDistribution", url: "/core/distribution/inventory" },
          { title: "inventoryMapView", url: "/core/distribution/map" },
        ],
      },
    ],
  },
];

/**
 * Returns the sidebar items based on the user's role.
 * Warehouse Managers get a restricted set of items;
 * all other roles get the default full sidebar.
 */
export function getSidebarItemsByRole(role: string | null): NavGroup[] {
  if (role === UserRole.WAREHOUSE_MANAGER) {
    return warehouseManagerSidebarItems;
  }
  return sidebarItems;
}
