import {
  Play,
  Tag,
  FileText,
  Package,
  Settings,
  Warehouse,
  Users,
  Building2,
  ArrowLeftRight,
  Rocket,
  BarChart3,
  PartyPopper,
} from "lucide-react";

export type StepCategory = "intro" | "inventory" | "resources" | "deployment" | "completion";

export interface GuidedSetupStepDef {
  id: number;
  key: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: any;
  category: StepCategory;
  isRequired: boolean;
  estimatedTime: string;
  helpText: string;
  videoSrc: string | null;
}

export const GUIDED_SETUP_STEPS: GuidedSetupStepDef[] = [
  {
    id: 0,
    key: "intro",
    title: "Welcome to Asset Management",
    shortTitle: "Let’s Set Things Up",
    description: "Understand what you'll set up and how asset management works end to end.",
    icon: Play,
    category: "intro",
    isRequired: false,
    estimatedTime: "2 min",
    helpText: "Watch a quick overview of the entire asset management workflow.",    videoSrc: null,  },
  {
    id: 1,
    key: "inventory-type",
    title: "Create Inventory Types",
    shortTitle: "Define Asset Types",
    description: "Define categories for your assets like Electronics, Furniture, or Consumables.",
    icon: Tag,
    category: "inventory",
    isRequired: true,
    estimatedTime: "2 min",
    helpText: "Types help organize reporting and permissions. You can always add more types later.",
    videoSrc: "/fieldlink/videos/step-inventory-type.mp4",
  },
  {
    id: 2,
    key: "product-catalog",
    title: "Create Product Catalog",
    shortTitle: "Create Products",
    description: "Create product models under each inventory type — e.g. 'Dell Latitude' under 'Electronics'.",
    icon: FileText,
    category: "inventory",
    isRequired: true,
    estimatedTime: "3 min",
    helpText: "Products represent models/items, not individual physical units.",
    videoSrc: "/fieldlink/videos/step-product-catalog.mp4",
  },
  {
    id: 3,
    key: "inventory-items",
    title: "Add Inventory Items",
    shortTitle: "Create Inventory Items",
    description: "Add individual physical inventory items with serial numbers, codes, and assign them to products.",
    icon: Package,
    category: "inventory",
    isRequired: true,
    estimatedTime: "5 min",
    helpText: "Each row here represents a real, trackable physical item in your organization.",
    videoSrc: "/fieldlink/videos/step-inventory-items.mp4",
  },
  {
    id: 4,
    key: "resource-type",
    title: "Create Resource Types",
    shortTitle: "Create Storage Types",
    description: "Define types of storage — Fixed (warehouses) or Mobile (vans, trucks).",
    icon: Settings,
    category: "resources",
    isRequired: true,
    estimatedTime: "2 min",
    helpText: "Resources are places where your inventory is stored or transported.",
    videoSrc: "/fieldlink/videos/step-resource-type.mp4",
  },
  {
    id: 5,
    key: "resources",
    title: "Create Resources",
    shortTitle: "Create Storage Locations",
    description: "Create actual storage locations like 'Mumbai Warehouse' or 'Field Van #3'.",
    icon: Warehouse,
    category: "resources",
    isRequired: true,
    estimatedTime: "3 min",
    helpText: "You can transfer assets between resources later from the Resource Inventory page.",
    videoSrc: "/fieldlink/videos/step-resources.mp4",
  },
  {
    id: 6,
    key: "field-agents",
    title: "Assign Field Agents",
    shortTitle: "Assign Field Agents to Vehicles",
    description: "Assign field agents to mobile resources so they own movement tracking.",
    icon: Users,
    category: "resources",
    isRequired: false,
    estimatedTime: "2 min",
    helpText: "The assigned field agent is in charge of moving inventories in their resource.",
    videoSrc: "/fieldlink/videos/step-field-agents.mp4",
  },
  {
    id: 7,
    key: "warehouse-managers",
    title: "Assign Warehouse Managers",
    shortTitle: "Assign Warehouse Managers to Warehouses",
    description: "Assign warehouse managers to fixed resources to control stock accuracy.",
    icon: Building2,
    category: "resources",
    isRequired: false,
    estimatedTime: "2 min",
    helpText: "Managers are responsible for inventory accuracy in their assigned warehouses.",
    videoSrc: "/fieldlink/videos/step-warehouse-managers.mp4",
  },
  {
    id: 8,
    key: "resource-inventory",
    title: "Map Inventory to Resources",
    shortTitle: "Place Inventory into Storage(Fixed or Mobile both)",
    description: "Assign inventory items to specific resources — warehouses or mobile units.",
    icon: ArrowLeftRight,
    category: "resources",
    isRequired: true,
    estimatedTime: "3 min",
    helpText: "This is where inventory meets storage. Pick a resource, then assign inventory to it.",
    videoSrc: "/fieldlink/videos/step-resource-inventory.mp4",
  },
  {
    id: 9,
    key: "deploy-assets",
    title: "Deploy Assets to Customers",
    shortTitle: "Learn Inventory Status Meanings",
    description: "Learn how assets get deployed to customer locations and what each status means.",
    icon: Rocket,
    category: "deployment",
    isRequired: false,
    estimatedTime: "2 min",
    helpText: "Deployed assets appear in the Asset Table. Their status can be changed to Faulty, In Repair, or End of Life.",
    videoSrc: "/fieldlink/videos/step-deploy-assets.mp4",
  },
  {
    id: 10,
    key: "stock-vs-assets",
    title: "Stock vs Asset Tables",
    shortTitle: "Understand Your Tables & Views",
    description: "Understand the difference between Stock and Asset tables — and how items flow between them.",
    icon: BarChart3,
    category: "deployment",
    isRequired: false,
    estimatedTime: "1 min",
    helpText: "Stock = everything not deployed. Assets = deployed at customer locations.",
    videoSrc: "/fieldlink/videos/step-stock-vs-assets.mp4",
  },
];

export const TOTAL_ACTIONABLE_STEPS = GUIDED_SETUP_STEPS.filter((s) => s.id > 0).length;

export function getStepByKey(key: string) {
  return GUIDED_SETUP_STEPS.find((s) => s.key === key);
}

export function getStepById(id: number) {
  return GUIDED_SETUP_STEPS.find((s) => s.id === id);
}
