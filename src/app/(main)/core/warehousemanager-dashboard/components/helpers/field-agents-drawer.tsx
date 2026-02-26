"use client";

import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { getFieldAgents } from "../../services";
import type { Scope, FieldAgentItem } from "../../types/warehousemanagerdashboard";
import {
  DrawerShell, TableSkeleton, EmptyRow, useDrawerData, InlinePanel,
} from "./shared-drawer";
import { FooterPagination } from "./footer-pagination";
import { cn } from "@/lib/utils";

// ── Agent stock sub-table ──────────────────────────────────────────────────────
function AgentStockPanel({ agent }: { agent: FieldAgentItem }) {
  const assets = agent.assets ?? [];

  return (
  
    <div className="flex flex-col">
      <div className="overflow-y-auto" style={{ maxHeight: 180 }}>
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted/60">
            <TableRow className="hover:bg-transparent border-b border-border/40">
              <TableHead className="text-xs h-8 py-0 text-muted-foreground w-[2%]">Sr.No</TableHead>
              <TableHead className="text-xs h-8 py-0 text-muted-foreground w-[18%]">Name</TableHead>
              <TableHead className="text-xs h-8 py-0 text-muted-foreground w-[20%]">Serial No.</TableHead>
              <TableHead className="text-center text-xs h-8 py-0 text-muted-foreground w-[30%]">Status</TableHead>
              <TableHead className="text-xs h-8 py-0 text-muted-foreground w-[22%]">Type</TableHead>
              <TableHead className="text-center text-xs h-8 py-0 text-muted-foreground w-[10%]">Qty</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.length === 0 ? (
              <EmptyRow cols={6} message="No stock for this agent" />
            ) : (
              assets.map((a, i) => (
                <TableRow
                  key={`agent-asset-${i}`}
                  className="hover:bg-black/5 dark:hover:bg-white/5 border-b border-border/30 transition-colors"
                >
                  <TableCell className="text-muted-foreground text-xs py-2">{i + 1}</TableCell>
                  <TableCell className="font-medium text-sm py-2">{a.asset_name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground py-2">{a.asset_serial_no || "-"}</TableCell>
                  <TableCell className="text-center py-2">
                    <Badge variant="secondary" className="text-xs font-normal">{a.asset_status}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm py-2">{a.asset_type}</TableCell>
                  <TableCell className="text-center tabular-nums font-medium text-sm py-2">{a.quantity ?? "-"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ── Drawer ────────────────────────────────────────────────────────────────────
export function FieldAgentsDrawer({
  open, onClose, scope,
}: {
  open: boolean; onClose: () => void; scope: Scope;
}) {
  const {
    data, loading, page, totalPages, totalCount, pageSize,
    search, setSearch, handlePageChange,
  } = useDrawerData<FieldAgentItem>(open, getFieldAgents, scope);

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
        <FooterPagination
          currentPage={page}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          loading={loading}
          onPageChange={handlePageChange}
          itemLabel="agents"
        />
      }
    >
      <div className="overflow-x-auto">
        <Table className="w-full">
          <TableHeader>
            <TableRow>
              <TableHead className="text-center w-12">No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="w-10">Email</TableHead>
              <TableHead className="text-center">Role</TableHead>
              <TableHead>Source</TableHead>
              <TableHead className="w-[180px]">Location</TableHead>
              <TableHead className="text-center">Stock</TableHead>
              <TableHead className="text-center w-12">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeleton cols={8} />
            ) : filtered.length === 0 ? (
              <EmptyRow cols={8} message="No field agents found" />
            ) : (
              filtered.map((agent, i) => {
                const rowId = agent.id ?? agent.fr_id ?? i;
                const isOpen = expandedId === rowId;
                return (
                  <React.Fragment key={`agent-${rowId}`}>
                    <TableRow
                      className={cn(
                        "transition-colors",
                        isOpen && "bg-muted/60 hover:bg-muted/60",
                      )}
                    >
                      <TableCell className="text-center text-muted-foreground text-sm">{i + 1}</TableCell>
                      <TableCell className="font-medium">{agent.fr_name}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{agent.fr_email || "-"}</TableCell>
                      <TableCell className="text-center">
                        {agent.fr_role ? (
                          <Badge variant="outline" className="text-xs font-normal">
                            {agent.fr_role}
                          </Badge>
                        ) : "-"}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{agent.fr_source || "-"}</TableCell>
                      <TableCell className="max-w-[180px]">
                        {agent.fr_location ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate text-muted-foreground text-sm cursor-default">
                                {agent.fr_location}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>{agent.fr_location}</TooltipContent>
                          </Tooltip>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center tabular-nums font-semibold">
                        {agent.assets?.length ?? 0}
                      </TableCell>
                      <TableCell className="text-center">
                        <button
                          onClick={() => toggleRow(rowId)}
                          aria-label={isOpen ? "Collapse assets" : "Expand assets"}
                          className={cn(
                            "inline-flex items-center justify-center size-7 rounded-md transition-all duration-150",
                            isOpen
                              ? "bg-primary/10 text-primary hover:bg-primary/20"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          {isOpen
                            ? <ChevronUp className="h-4 w-4" />
                            : <ChevronDown className="h-4 w-4" />
                          }
                        </button>
                      </TableCell>
                    </TableRow>

                    <TableRow className="hover:bg-transparent border-0 p-0">
                      <TableCell colSpan={8} className="p-0 border-0">
                        <InlinePanel open={isOpen} onClose={() => setExpandedId(null)}>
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