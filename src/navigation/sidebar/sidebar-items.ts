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
        title: "CRM",
        url: "/core/crm",
        icon: ChartBar,
        comingSoon: true,
      },
      {
        title: "Finance",
        url: "/core/finance",
        icon: Banknote,
        comingSoon: true,

      },
      {
        title: "Analytics",
        url: "/core/coming-soon",
        icon: Gauge,
        comingSoon: true,
      },
      {
        title: "E-commerce",
        url: "/core/coming-soon",
        icon: ShoppingBag,
        comingSoon: true,
      },
    ],
  },
  {
    id: 2,
    label: "Pages",
    items: [
      // {
      //   title: "Email",
      //   url: "/core/coming-soon",
      //   icon: Mail,
      //   comingSoon: true,
      // },
      // {
      //   title: "Chat",
      //   url: "/core/coming-soon",
      //   icon: MessageSquare,
      //   comingSoon: true,
      // },
      {
        title: "Calendar",
        url: "/core/coming-soon",
        icon: Calendar,
        comingSoon: true,
      },
      // {
      //   title: "Kanban",
      //   url: "/core/coming-soon",
      //   icon: Kanban,
      //   comingSoon: true,
      // },
      // {
      //   title: "Invoice",
      //   url: "/core/coming-soon",
      //   icon: ReceiptText,
      //   comingSoon: true,
      // },
      {
        title: "Users",
        url: "/core/coming-soon",
        icon: Users,
        comingSoon: true,
      },
      {
        title: "Admin Settings",
        url: "/core/settings",
        icon: Cog,
        subItems: [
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
          {
            title: "Asset Management",
            url: "/core/settings?scrollTo=inventory-management",
            icon: Package,
          },
        ],
      },
      {
        title: "Roles",
        url: "/core/coming-soon",
        icon: Lock,
        comingSoon: true,
      },
      {
        title: "Authentication",
        url: "/auth",
        icon: Fingerprint,
        subItems: [
          { title: "Login v1", url: "/auth/v1/login", newTab: true },
          { title: "Login v2", url: "/auth/v2/login", newTab: true },
          { title: "Register v1", url: "/auth/v1/register", newTab: true },
          { title: "Register v2", url: "/auth/v2/register", newTab: true },
        ],
        comingSoon: true,
      },
    ],
  },
  {
    id: 3,
    label: "Misc",
    items: [
      {
        title: "Others",
        url: "/core/coming-soon",
        icon: SquareArrowUpRight,
        comingSoon: true,
      },
    ],
  },
];
