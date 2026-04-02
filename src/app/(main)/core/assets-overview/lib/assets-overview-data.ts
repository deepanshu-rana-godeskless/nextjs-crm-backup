/* eslint-disable max-lines */

import type { ChartConfig } from "@/components/ui/chart";
import type {
    AssetInventoryRow,
    AssetLifecycleDataPoint,
    AssetMapMarker,
    AssetFeaturedLocation,
    StatCardData,
} from "../types/assets-overview";

// ── Stat card definitions ──────────────────────────────────────────────────────

/** Default stats — used for "Last 7 Days" / initial load */
const DEFAULT_STATS: StatCardData[] = [
    {
        title: "Total Assets",
        subtitle: "Total Assets",
        value: 1248,
        change: "+12.5%",
        changeType: "positive",
        sparklineData: [40, 55, 45, 60, 50, 65],
    },
    {
        title: "Idle Inventory",
        subtitle: "Total Idle",
        value: 342,
        change: "-8.3%",
        changeType: "negative",
        sparklineData: [30, 25, 35, 28, 22, 18],
    },
    {
        title: "Low Stock Alerts",
        subtitle: "Total Alerts",
        value: 18,
        change: "+3.2%",
        changeType: "positive",
        sparklineData: [5, 8, 6, 10, 7, 12],
    },
    {
        title: "Customers With Active Assets",
        subtitle: "Total Clients",
        value: 856,
        change: "+5.7%",
        changeType: "positive",
        sparklineData: [60, 70, 65, 80, 75, 90],
    },
];

/**
 * Returns stat cards with values scaled by a seed derived from the date range.
 * This gives the illusion of different data per date selection.
 */
export function getStatCards(dateFrom: string, dateTo: string): StatCardData[] {
    const seed = simpleHash(dateFrom + dateTo);
    return DEFAULT_STATS.map((card) => {
        const factor = 0.7 + (((seed * (card.value % 7 + 1)) % 60) / 100);
        const newValue = Math.round(card.value * factor);
        const pctChange = (((factor - 1) * 100).toFixed(1));
        const isPositive = factor >= 1;
        return {
            ...card,
            value: newValue,
            change: `${isPositive ? "+" : ""}${pctChange}%`,
            changeType: isPositive ? "positive" : "negative",
            sparklineData: card.sparklineData.map((v) =>
                Math.round(v * factor)
            ),
        };
    });
}

// ── Lifecycle chart data ───────────────────────────────────────────────────────

const BASE_LIFECYCLE_DATA: AssetLifecycleDataPoint[] = [
    { month: "Jan", idle: 580, active: 320, maintenance: 120 },
    { month: "Feb", idle: 540, active: 310, maintenance: 135 },
    { month: "Mar", idle: 620, active: 350, maintenance: 110 },
    { month: "Apr", idle: 600, active: 380, maintenance: 150 },
    { month: "May", idle: 560, active: 360, maintenance: 128 },
    { month: "Jun", idle: 630, active: 400, maintenance: 142 },
    { month: "Jul", idle: 580, active: 420, maintenance: 115 },
    { month: "Aug", idle: 650, active: 390, maintenance: 155 },
    { month: "Sep", idle: 680, active: 430, maintenance: 130 },
    { month: "Oct", idle: 640, active: 460, maintenance: 148 },
    { month: "Nov", idle: 700, active: 440, maintenance: 125 },
    { month: "Dec", idle: 720, active: 480, maintenance: 140 },
];

export function getLifecycleData(
    dateFrom: string,
    dateTo: string
): AssetLifecycleDataPoint[] {
    const seed = simpleHash(dateFrom + dateTo);
    return BASE_LIFECYCLE_DATA.map((point) => {
        const factor = 0.75 + (((seed * (point.idle % 5 + 1)) % 50) / 100);
        return {
            month: point.month,
            idle: Math.round(point.idle * factor),
            active: Math.round(point.active * factor),
            maintenance: Math.round(point.maintenance * factor),
        };
    });
}

export const lifecycleChartConfig = {
    idle: {
        label: "Idle",
        color: "var(--chart-1)",
    },
    active: {
        label: "Active",
        color: "var(--chart-2)",
    },
    maintenance: {
        label: "Under Maintenance",
        color: "var(--chart-3)",
    },
} satisfies ChartConfig;

// ── Map markers ────────────────────────────────────────────────────────────────

export const MAP_MARKERS: AssetMapMarker[] = [
    { id: "1", name: "Main Warehouse", lat: 28.6139, lng: 77.209, value: 2411, color: "#6366f1" },
    { id: "2", name: "South Hub", lat: 12.9716, lng: 77.5946, value: 4131, color: "#22c55e" },
    { id: "3", name: "West Depot", lat: 19.076, lng: 72.8777, value: 2373, color: "#6366f1" },
    { id: "4", name: "North Center", lat: 30.7333, lng: 76.7794, value: 1856, color: "#f59e0b" },
    { id: "5", name: "East Facility", lat: 22.5726, lng: 88.3639, value: 1420, color: "#ef4444" },
];

export const FEATURED_LOCATION: AssetFeaturedLocation = {
    name: "South Hub Warehouse",
    address: "1234 E Purwokerto South East, 2374",
    image: "/assets/warehouse-featured.jpg",
    warehouses: 3,
    items: 156,
    distance: "3.1 Km",
};

// ── Inventory table rows ───────────────────────────────────────────────────────

export const INVENTORY_TABLE_DATA: AssetInventoryRow[] = [
    {
        id: 1,
        name: "Router Pro X200",
        image: "/avatars/01.png",
        address: "7529 E. Pecan St.",
        ownerName: "Cameron William",
        ownerAvatar: "/avatars/02.png",
        type: "Hardware",
        status: "Maintenance",
    },
    {
        id: 2,
        name: "Toner Cartridge HP",
        image: "/avatars/03.png",
        address: "775 Rolling Green Rd.",
        ownerName: "Albert Flores",
        ownerAvatar: "/avatars/04.png",
        type: "Consumable",
        status: "Available",
    },
    {
        id: 3,
        name: "Network Switch 48P",
        image: "/avatars/05.png",
        address: "3605 Parker Rd.",
        ownerName: "Ralph Edwards",
        ownerAvatar: "/avatars/01.png",
        type: "Hardware",
        status: "Unavailable",
    },
    {
        id: 4,
        name: "Label Printer Z400",
        image: "/avatars/02.png",
        address: "7529 E. Pecan St.",
        ownerName: "Annette Black",
        ownerAvatar: "/avatars/03.png",
        type: "Hardware",
        status: "Unavailable",
    },
    {
        id: 5,
        name: "Ink Refill Kit",
        image: "/avatars/04.png",
        address: "8080 Railroad St.",
        ownerName: "Jacob Jones",
        ownerAvatar: "/avatars/05.png",
        type: "Consumable",
        status: "Maintenance",
    },
    {
        id: 6,
        name: "Fiber Optic Cable",
        image: "/avatars/01.png",
        address: "3605 Parker Rd.",
        ownerName: "Floyd Miles",
        ownerAvatar: "/avatars/02.png",
        type: "Hardware",
        status: "Available",
    },
    {
        id: 7,
        name: "Cleaning Solution 5L",
        image: "/avatars/03.png",
        address: "775 Rolling Green Rd.",
        ownerName: "Guy Hawkins",
        ownerAvatar: "/avatars/04.png",
        type: "Consumable",
        status: "Maintenance",
    },
    {
        id: 8,
        name: "UPS Battery 3kVA",
        image: "/avatars/05.png",
        address: "3605 Parker Rd.",
        ownerName: "Arlene McCoy",
        ownerAvatar: "/avatars/01.png",
        type: "Hardware",
        status: "Unavailable",
    },
    {
        id: 9,
        name: "Thermal Paper Roll",
        image: "/avatars/02.png",
        address: "3890 Poplar Dr.",
        ownerName: "Leslie Alexean",
        ownerAvatar: "/avatars/03.png",
        type: "Consumable",
        status: "Available",
    },
    {
        id: 10,
        name: "Rack Mount Server",
        image: "/avatars/04.png",
        address: "8080 Railroad St.",
        ownerName: "Eleanor Pena",
        ownerAvatar: "/avatars/05.png",
        type: "Hardware",
        status: "Available",
    },
];

// ── Sparkline config for stat cards ────────────────────────────────────────────

export const sparklineChartConfig = {
    value: {
        label: "Value",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig;

// ── Helpers ────────────────────────────────────────────────────────────────────

/** Deterministic hash for seeding "different" data per date range */
function simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash + char) | 0;
    }
    return Math.abs(hash);
}
