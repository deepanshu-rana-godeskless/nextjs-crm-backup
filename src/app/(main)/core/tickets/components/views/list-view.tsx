"use client";

import * as React from "react";
import { Table } from "@tanstack/react-table";
import { Card, CardContent } from "@/components/ui/card";
import { TicketsDataTable } from "../tickets-data-table";
import { TicketsFilters } from "../tickets-filters";
import { columns, type TicketRow } from "../columns";

interface ListViewProps {
  tickets?: TicketRow[];
  loading?: boolean;
  error?: string | null;
  currentPage?: number;
  totalPages?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
}

export default function ListView({
  tickets = [],
  loading = false,
  error = null,
  currentPage = 1,
  totalPages = 1,
  totalCount = 0,
  onPageChange,
}: ListViewProps) {
  
  const [table, setTable] = React.useState<Table<TicketRow> | null>(null);

  return (
    <div className="w-full space-y-4">
      {/* Error display inside layout for consistency */}
      {error && (
        <Card>
          <CardContent className="flex items-center justify-center h-48">
            <div className="text-center">
              <p className="text-destructive font-medium">Error loading tickets</p>
              <p className="text-sm text-muted-foreground mt-1">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <TicketsFilters table={table} data={tickets} currentPage={currentPage} />

      {/* Table */}
      <TicketsDataTable
        columns={columns}
        data={tickets}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        loading={loading}
        onPageChange={onPageChange}
        onTableInstance={setTable}
      />
    </div>
  );
}
