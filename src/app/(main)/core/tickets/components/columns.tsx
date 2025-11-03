"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { EllipsisVertical } from "lucide-react";

import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// Color palette for agent avatars (theme-aware)
const AGENT_AVATAR_COLORS = [
  "bg-blue-500 dark:bg-blue-400 text-white",
  "bg-orange-500 dark:bg-orange-400 text-white",
  "bg-green-500 dark:bg-green-400 text-white",
  "bg-teal-500 dark:bg-teal-400 text-white",
  "bg-[#fd0d7f] dark:bg-[#fd0d7f] text-white",
  "bg-yellow-500 dark:bg-yellow-400 text-white",
  "bg-purple-500 dark:bg-purple-400 text-white",
  "bg-red-500 dark:bg-red-400 text-white",
  "bg-cyan-500 dark:bg-cyan-400 text-white",
  "bg-lime-500 dark:bg-lime-400 text-white",
];

// Hash function to pick a color based on agent name/initial
function getAgentAvatarColor(name: string | undefined) {
  if (!name) return AGENT_AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AGENT_AVATAR_COLORS[Math.abs(hash) % AGENT_AVATAR_COLORS.length];
}
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type TicketRow = {
  id: number;
  name: string;
  ticket_priority: string;
  ticket_status: string;
  requester_name: string;
  reported_date: string;
  visit_details: Array<{
    assigned_user?: {
      first_name: string;
      last_name: string;
      full_name: string;
    };
  }>;
};

const PRIORITY_STYLES: Record<
  string,
  { badge: string; dot: string; text: string; order: number }
> = {
  low: {
    badge: "bg-green-100 dark:bg-green-800/60 border border-green-200 dark:border-green-700",
    dot: "bg-green-400 dark:bg-green-300",
    text: "text-green-900 dark:text-green-100 font-semibold",
    order: 1,
  },
  medium: {
    badge: "bg-yellow-100 dark:bg-yellow-700/60 border border-yellow-200 dark:border-yellow-600",
    dot: "bg-yellow-400 dark:bg-yellow-200",
    text: "text-yellow-900 dark:text-yellow-100 font-semibold",
    order: 2,
  },
  high: {
    badge: "bg-red-100 dark:bg-red-800/60 border border-red-200 dark:border-red-700",
    dot: "bg-red-400 dark:bg-red-300",
    text: "text-red-900 dark:text-red-100 font-semibold",
    order: 3,
  },
  urgent: {
    badge: "bg-pink-200 dark:bg-pink-900/80 border border-pink-300 dark:border-pink-800",
    dot: "bg-pink-500 dark:bg-pink-300",
    text: "text-pink-900 dark:text-pink-100 font-semibold",
    order: 4,
  },
  critical: {
    badge: "bg-red-200 dark:bg-red-900/80 border border-red-300 dark:border-red-800",
    dot: "bg-red-600 dark:bg-red-400",
    text: "text-red-900 dark:text-red-100 font-semibold",
    order: 5,
  },
};

export const columns: ColumnDef<TicketRow>[] = [
  // ✅ Selection (no changes)
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all rows"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },

  // ✅ Ticket ID
  {
    accessorKey: "id",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Ticket ID" />
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-2 tabular-nums">
        <div
          className={cn(
            "w-2 h-2 rounded-full",
            row.original.ticket_status === "Open"
              ? "bg-red-500"
              : "bg-gray-400"
          )}
        />
        TC-{String(row.original.id).padStart(4, "0")}
      </div>
    ),
    enableHiding: false,
  },

  // ✅ Subject column
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Subject" />
    ),
    cell: ({ row }) => (
      <span className="truncate block font-medium max-w-[260px]">
        {row.original.name ?? "-"}
      </span>
    ),
    enableHiding: false,
  },

  // ✅ Priority (with sortingFn)
  {
    accessorKey: "ticket_priority",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Priority" />
    ),
    sortingFn: (rowA, rowB) => {
      const a = PRIORITY_STYLES[rowA.original.ticket_priority?.toLowerCase()]?.order || 0;
      const b = PRIORITY_STYLES[rowB.original.ticket_priority?.toLowerCase()]?.order || 0;
      return a - b;
    },
    cell: ({ row }) => {
      const raw = row.original.ticket_priority ?? "Low";
      const key = raw.trim().toLowerCase();
      const style = PRIORITY_STYLES[key] ?? PRIORITY_STYLES.low;

      return (
        <span
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs ${style.badge} ${style.text}`}
        >
          <span className={`w-2 h-2 rounded-full ${style.dot}`} />
          {raw.charAt(0).toUpperCase() + raw.slice(1)}
        </span>
      );
    },
  },

  // ✅ Assigned Agent
  {
    accessorKey: "assigned_agent",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Agent" />
    ),
    cell: ({ row }) => {
      const agent = row.original.visit_details?.[0]?.assigned_user;
      if (agent) {
        const initial = agent.first_name?.[0]?.toUpperCase() ?? "?";
        const colorClass = getAgentAvatarColor(agent.full_name || agent.first_name || initial);
        return (
          <div className="flex items-center gap-2 min-w-0">
            <Avatar className="h-7 w-7 shrink-0">
              <AvatarFallback className={`text-xs ${colorClass}`}>
                {initial}
              </AvatarFallback>
            </Avatar>
            <span className="truncate">{agent.full_name}</span>
          </div>
        );
      }
      return (
        <Button
          variant="ghost"
          size="sm"
          className="p-0 text-primary hover:underline text-xs"
        >
          + Assign
        </Button>
      );
    },
  },

  // ✅ Requester
  {
    accessorKey: "requester_name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Requester" />
    ),
    cell: ({ row }) => row.original.requester_name ?? "Unknown",
  },

  // ✅ Date
  {
    accessorKey: "reported_date",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Date Submitted" />
    ),
    cell: ({ row }) => {
      const date = row.original.reported_date;
      return date
        ? new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "-";
    },
  },

  // ✅ Actions menu (unchanged, just safer)
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <EllipsisVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() =>
              navigator.clipboard.writeText(row.original.id.toString())
            }
          >
            Copy ticket ID
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>View details</DropdownMenuItem>
          <DropdownMenuItem>Edit ticket</DropdownMenuItem>
          <DropdownMenuItem>Assign agent</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];
