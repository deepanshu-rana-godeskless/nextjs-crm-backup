"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TicketsDataTable } from "../helpers/tickets-data-table";
// import filter components directly from tickets-filters
import { columns } from "../helpers/columns";
import { TicketDetailsDialog } from "../containers/ticket-details-dialog";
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


  // Dialog state for Edit Ticket
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [selectedTicketId, setSelectedTicketId] = React.useState<string | number | null>(null);
  const [token, setToken] = React.useState("");

  // Provide dialog open handler to actions via context
  const handleEditTicket = (ticketId: string | number) => {
    // Read token from cookies
    const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);
    const tokenValue = match ? decodeURIComponent(match[1]) : "";
    if (!tokenValue) {
      console.error(`[TicketDetailsDialog] ListView: Missing access token for ticket ${ticketId}`);
    } else {
      console.log(`[TicketDetailsDialog] ListView access token:`, tokenValue);
    }
    setSelectedTicketId(ticketId);
    setToken(tokenValue);
    setDetailsOpen(true);
  };

  // Render TicketDetailsDialog globally for this view
  return (
    <div className="w-full space-y-4">
      <TicketDetailsDialog
        open={detailsOpen}
        ticketId={selectedTicketId}
        token={token}
        onClose={() => { setDetailsOpen(false); setSelectedTicketId(null); setToken(""); }}
      />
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
        meta={{ isCustomerTrialExpired, handleEditTicket }}
      />
    </div>
  );
}
