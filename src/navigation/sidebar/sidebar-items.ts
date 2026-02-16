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
  PanelsTopLeft
} from "lucide-react";

export interface NavSubItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavMainItem {
  title: string;
  url: string;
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
        url: "/core/assets",
        icon: PanelsTopLeft,
      },
    ]
  },
];
