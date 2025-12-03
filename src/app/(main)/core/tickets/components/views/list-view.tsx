"use client";
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TicketsDataTable } from "../helpers/tickets-data-table";
import { deleteTicket, getAllTicketsList } from "../../services";
// import filter components directly from tickets-filters
import { columns } from "../helpers/columns";
import type { TicketRow } from "../../types/ticket";
import { useGoToTicketDetails } from '../../lib/ticket-utils';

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
  params?: any; // filter/search params for ticket list API
  cookies?: string;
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
  params = {},
  cookies = "",
}: ListViewProps) {
  // Use local state for tickets to enable SPA updates
  const [localTickets, setLocalTickets] = useState<TicketRow[]>(tickets);
  const [isRefreshing, setIsRefreshing] = useState(false);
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

  // Get access token for API actions
  const match = typeof document !== "undefined" ? document.cookie.match(/(?:^|; )access_token=([^;]*)/) : null;
  const accessToken = match ? decodeURIComponent(match[1]) : "";

  // Get trialExpired from cookies
  const trialExpiredMatch = typeof document !== "undefined" ? document.cookie.match(/(?:^|; )trialExpired=([^;]*)/) : null;
  const trialExpired = trialExpiredMatch ? trialExpiredMatch[1] === "true" : false;

   React.useEffect(() => {
    setLocalTickets(tickets);
  }, [tickets]);

  // Robust: Show skeleton immediately, fetch fresh data, then update
  const handleTicketDeleted = async () => {
    setIsRefreshing(true);
    setLocalTickets([]); // Show skeleton immediately
    try {
      const response = await getAllTicketsList(accessToken, params, currentPage, cookies);
      // Defensive: check for correct shape
      const ticketsArray =
        response?.data?.[0]?.results && Array.isArray(response.data[0].results)
          ? response.data[0].results
          : [];
      setLocalTickets(ticketsArray);
    } finally {
      setIsRefreshing(false);
    }
  };

  const goToTicketDetails = useGoToTicketDetails();
  // Render TicketDetailsDialog globally for this view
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
        data={localTickets}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        loading={isRefreshing || loading}
        onPageChange={onPageChange}
        onTableInstance={setTable}
        meta={{
          isCustomerTrialExpired,
          handleEditTicket,
          deleteTicket,
          getAllTicketsList,
          token: accessToken,
          params,
          page: currentPage,
          cookies,
          trialExpired,
          onTicketDeleted: handleTicketDeleted,
          goToTicketDetails,
        }}
      />
    </div>
  );
}