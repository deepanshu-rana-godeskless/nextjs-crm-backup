"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TicketsDataTable } from "../helpers/tickets-data-table";
// import filter components directly from tickets-filters
import { columns } from "../helpers/columns";
import type { TicketRow } from "../../types/ticket";

interface ListViewProps {
  tickets?: TicketRow[];
  loading?: boolean;
  error?: string | null;
  currentPage?: number;
  totalPages?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  table?: any;
  setTable?: (table: any) => void;
  isCustomerTrialExpired?: boolean;
}

export default function ListView({
  tickets = [],
  loading = false,
  error = null,
  currentPage = 1,
  table,
  setTable,
  totalPages = 1,
  totalCount = 0,
  onPageChange,
  isCustomerTrialExpired = false,
}: ListViewProps) {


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
        meta={{ isCustomerTrialExpired }}
      />
    </div>
  );
}
