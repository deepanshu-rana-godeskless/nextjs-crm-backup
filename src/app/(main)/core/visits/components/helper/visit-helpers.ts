export const AGENT_AVATAR_COLORS = [
  "bg-blue-500 text-white",
  "bg-orange-500 text-white",
  "bg-green-500 text-white",
  "bg-teal-500 text-white",
  "bg-pink-600 text-white",
  "bg-yellow-500 text-white",
  "bg-purple-500 text-white",
  "bg-red-500 text-white",
  "bg-cyan-500 text-white",
  "bg-lime-500 text-white",
];

export const PRIORITY_STYLES = {
    low: {
        badge: "bg-green-100 dark:bg-green-800/60 border border-green-200 dark:border-green-700",
        dot: "bg-green-400 dark:bg-green-300",
        text: "text-green-900 dark:text-green-100 font-semibold",
    },
    medium: {
        badge: "bg-yellow-100 dark:bg-yellow-700/60 border border-yellow-200 dark:border-yellow-600",
        dot: "bg-yellow-400 dark:bg-yellow-200",
        text: "text-yellow-900 dark:text-yellow-100 font-semibold",
    },
    high: {
        badge: "bg-red-100 dark:bg-red-800/60 border border-red-200 dark:border-red-700",
        dot: "bg-red-400 dark:bg-red-300",
        text: "text-red-900 dark:text-red-100 font-semibold",
    },
    urgent: {
        badge: "bg-pink-200 dark:bg-pink-900/80 border border-pink-300 dark:border-pink-800",
        dot: "bg-pink-500 dark:bg-pink-300",
        text: "text-pink-900 dark:text-pink-100 font-semibold",
    },
    critical: {
        badge: "bg-red-200 dark:bg-red-900/80 border border-red-300 dark:border-red-800",
        dot: "bg-red-600 dark:bg-red-400",
        text: "text-red-900 dark:text-red-100 font-semibold",
    },
};

// RANDOM AVATAR COLORS
export const AVATAR_COLORS = [
    "bg-blue-500 text-white",
    "bg-orange-500 text-white",
    "bg-green-500 text-white",
    "bg-purple-500 text-white",
    "bg-red-500 text-white",
    "bg-teal-500 text-white",
];

export const getAvatarColor = (name?: string) => {
    if (!name) return AVATAR_COLORS[0];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

// visit-status.ts
// visit-status.ts
export enum VisitStatus {
  OPEN = "Open",
  INPROGRESS = "Inprogress",
  CANCELLED = "Cancelled",
  CLOSURE = "Closure",
  CLOSED = "Closed",
  REOPEN = "Reopen",
  PENDING = "Pending",
  RESOLVED = "Resolved",
  CRITICAL = "Critical",
  WAITING_ON_CUSTOMER = "Waiting on Customer",
  WAITING_ON_THIRD_PARTY = "Waiting on Third Party",
  ACCEPTED_BY_TECHNICIAN = "Accepted by Technician",
  REJECTED_BY_TECHNICIAN = "Rejected by Technician",
  REASSIGNMENT = "Reassign",
  RESCHEDULE = "Reschedule",
}

