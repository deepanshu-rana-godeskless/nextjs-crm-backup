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

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Dashboards",
    items: [
      {
        title: "Dashboard",
        url: "/core/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Tickets",
        url: "/core/tickets",
        icon: Ticket,
      },
      {
        title: "Calendar",
        url: "/core/coming-soon",
        icon: CalendarDays,
        comingSoon: true,
      },
      {
        title: "Tracking",
        url: "/core/tracking",
        icon: Navigation,
        comingSoon: true,

      },
      {
        title: "Reports",
        url: "/core/reports",
        icon: FileChartColumnIncreasing,
        comingSoon: true,
      },
      // {
      //   title: "Analytics Center",
      //   url: "/core/analytics-center",
      //   icon: ChartSpline,
      //   comingSoon: true,
      // },
    ],
  },
  {
    id: 2,
    label: "Admin Settings",
    items: [
      {
        title: "General Settings",
        url: "/core/settings?scrollTo=general-settings",
        icon: SlidersHorizontal,
      },
      {
        title: "User Management",
        url: "/core/settings?scrollTo=user-management",
        icon: Users,
      },
      {
        title: "Service Catalog",
        url: "/core/settings?scrollTo=service-catalog",
        icon: Briefcase,
      },
      // {
      //   title: "Authentication",
      //   url: "/auth",
      //   icon: Fingerprint,
      //   subItems: [
      //     { title: "Login v1", url: "/auth/v1/login", newTab: true },
      //     { title: "Login v2", url: "/auth/v2/login", newTab: true },
      //     { title: "Register v1", url: "/auth/v1/register", newTab: true },
      //     { title: "Register v2", url: "/auth/v2/register", newTab: true },
      //   ],
      //   comingSoon: true,
      // },
    ],
  },
  {
    id: 3,
    label: "Asset Management",
    items: [
      {
        title: "Assets Overview",
        url: "/core/assets-overview",
        icon: Package,
      },
      {
        title: "Guided Setup",
        url: "/core/guided-setup",
        icon: WandSparkles,
      },
      {
        title: "Inventory",
        icon: Boxes,
        subItems: [
          { title: "Inventory Type", url: "/core/inventory/type" },
          { title: "Product Catalog", url: "/core/inventory/catalog" },
          { title: "Inventory", url: "/core/inventory/inventory" },
          { title: "Assets", url: "/core/inventory/assets" },
          { title: "Stock", url: "/core/inventory/stock" },
        ],
      },
      {
        title: "Resource",
        icon: Store,
        subItems: [
          { title: "Resource Type", url: "/core/resources/type" },
          { title: "Resources", url: "/core/resources/resources" },
          { title: "Field Resources", url: "/core/resources/field" },
          { title: "Warehouse Mapping", url: "/core/resources/warehouse" },
          { title: "Resource Inventory", url: "/core/resources/inventory" },
        ],
      },
      {
        title: "Distribution",
        icon: Truck,
        subItems: [
          { title: "Inventory Distribution", url: "/core/distribution/inventory" },
          { title: "Inventory Map View", url: "/core/distribution/map" },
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
    label: "Dashboards",
    items: [
      {
        title: "Dashboard",
        url: "/core/warehousemanager-dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "My Warehouses",
        url: "/core/warehousemanager-mywarehouses",
        icon: Warehouse,
      },
    ],
  },
  {
    id: 3,
    label: "Asset Management",
    items: [
      {
        title: "Assets Overview",
        url: "/core/assets-overview",
        icon: Package,
      },
      {
        title: "Guided Setup",
        url: "/core/guided-setup",
        icon: WandSparkles,
      },
      {
        title: "Inventory",
        icon: Boxes,
        subItems: [
          { title: "Inventory Type", url: "/core/inventory/type" },
          { title: "Product Catalog", url: "/core/inventory/catalog" },
          { title: "Inventory", url: "/core/inventory/inventory" },
          { title: "Assets", url: "/core/inventory/assets" },
          { title: "Stock", url: "/core/inventory/stock" },
        ],
      },
      {
        title: "Resource",
        icon: Store,
        subItems: [
          { title: "Resource Type", url: "/core/resources/type" },
          { title: "Resources", url: "/core/resources/resources" },
          { title: "Field Resources", url: "/core/resources/field" },
          { title: "Warehouse Mapping", url: "/core/resources/warehouse" },
          { title: "Resource Inventory", url: "/core/resources/inventory" },
        ],
      },
      {
        title: "Distribution",
        icon: Truck,
        subItems: [
          { title: "Inventory Distribution", url: "/core/distribution/inventory" },
          { title: "Inventory Map View", url: "/core/distribution/map" },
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
