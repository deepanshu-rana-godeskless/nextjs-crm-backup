"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ChevronDown } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { getFieldAgents } from "../../services";
import type { Scope, FieldAgentItem } from "../../types/warehousemanagerdashboard";
import {
  DrawerShell, TableSkeleton, EmptyRow, PaginationBar,
  useDrawerData, InlinePanel,
} from "./shared-drawer";
import { cn } from "@/lib/utils";

// ── Agent stock sub-table ──────────────────────────────────────────────────────
function AgentStockPanel({ agent }: { agent: FieldAgentItem }) {
  const assets = agent.assets ?? [];
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-center w-10">No.</TableHead>
          <TableHead>Serial No.</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Type</TableHead>
          <TableHead className="text-center">Qty</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.length === 0 ? (
          <EmptyRow cols={6} message="No stock for this agent" />
        ) : (
          assets.map((a, i) => (
            <TableRow key={`agent-asset-${i}`}>
              <TableCell className="text-center text-muted-foreground text-xs">{i + 1}</TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">{a.asset_serial_no || "—"}</TableCell>
              <TableCell className="font-medium text-sm">{a.asset_name}</TableCell>
              <TableCell>
                <Badge variant="secondary" className="text-xs font-normal">{a.asset_status}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">{a.asset_type}</TableCell>
              <TableCell className="text-center tabular-nums font-medium text-sm">{a.quantity ?? "—"}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}

// ── Drawer ────────────────────────────────────────────────────────────────────
export function FieldAgentsDrawer({
  open, onClose, scope,
}: {
  open: boolean; onClose: () => void; scope: Scope;
}) {
  const { data, loading, page, totalPages, search, setSearch, handlePageChange } =
    useDrawerData<FieldAgentItem>(open, getFieldAgents, scope);

  const [expandedId, setExpandedId] = useState<number | string | null>(null);

  const filtered = data.filter(
    (a) =>
      !search ||
      a.fr_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.fr_location?.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleRow = (id: number | string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  return (
    <DrawerShell
      open={open}
      onClose={onClose}
      title="Field Agents"
      onPanelClose={() => setExpandedId(null)}
      footer={
        <PaginationBar
          page={page}
          totalPages={totalPages}
          loading={loading}
          onChange={handlePageChange}
        />
      }
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center w-12">No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-center">Stock Count</TableHead>
              <TableHead className="text-center">Stock</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeleton cols={5} />
            ) : filtered.length === 0 ? (
              <EmptyRow cols={5} message="No field agents found" />
            ) : (
              filtered.map((agent, i) => {
                const rowId = agent.id ?? i;
                const isOpen = expandedId === rowId;
                return (
                  <React.Fragment key={`agent-${rowId}`}>
                    <TableRow>
                      <TableCell className="text-center text-muted-foreground">{i + 1}</TableCell>
                      <TableCell className="font-medium">{agent.fr_name}</TableCell>
                      <TableCell className="text-muted-foreground">{agent.fr_location || "—"}</TableCell>
                      <TableCell className="text-center tabular-nums font-semibold">
                        {agent.assets?.length ?? 0}
                      </TableCell>
                      <TableCell className="text-center">
                        <button
                          onClick={() => toggleRow(rowId)}
                          className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-200",
                            isOpen
                              ? "bg-primary/10 text-primary hover:bg-primary/20"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-400 dark:hover:bg-blue-900",
                          )}
                        >
                          <ChevronDown
                            className={cn(
                              "h-3.5 w-3.5 transition-transform duration-200",
                              isOpen ? "rotate-0" : "-rotate-90",
                            )}
                          />
                          {isOpen ? "Hide" : "View"}
                        </button>
                      </TableCell>
                    </TableRow>

                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={5} className="p-0 border-0">
                        <InlinePanel
                          open={isOpen}
                          onClose={() => setExpandedId(null)}
                        >
                          <AgentStockPanel agent={agent} />
                        </InlinePanel>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </DrawerShell>
  );
}