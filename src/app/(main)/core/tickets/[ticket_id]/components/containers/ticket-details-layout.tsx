import React, { useState, useEffect, useCallback } from 'react';
import { Card } from "@/components/ui/card";
import { SpinnerCustom } from '@/components/ui/spinner';
import { useParams } from "next/navigation";
import TopCardContainer from './top-card-container';
import RightSidebarCardContainer from './right-sidebar-card-container';
import TabsContainer from './tabs-container';
import { getTicketDetails } from '../../services';
import { authUtils } from '@/lib/auth-utils';
import type { TicketDetails } from '../../types/ticket-details';

export default function TicketDetailsLayout() {
  const params = useParams();
  const ticketId = params.ticket_id as string;
  const [ticket, setTicket] = useState<TicketDetails | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch ticket details
  const fetchTicket = useCallback(async () => {
    try {
      const token = authUtils.getToken();
      if (!token) return;

      const response = await getTicketDetails(token, ticketId);
      if (response.status && response.data?.[0]) {
        setTicket(response.data[0]);
      }
    } catch (error) {
      console.error("Failed to fetch ticket:", error);
    }
  }, [ticketId]);

  useEffect(() => {
    async function initialFetch() {
      await fetchTicket();
      setLoading(false);
    }

    if (ticketId) initialFetch();
  }, [ticketId, fetchTicket]);

  // Callback for when a visit is created - refresh ticket data
  const handleVisitCreated = useCallback(async () => {
    await fetchTicket();
  }, [fetchTicket]);

  // Handle ticket updates from child components
  const handleTicketUpdate = (updatedTicket: TicketDetails) => {
    setTicket(updatedTicket);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <SpinnerCustom />
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row bg-background text-foreground w-full">  
    {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Top Card */}
        <div className="w-full flex-shrink-0">
          <TopCardContainer ticket={ticket} onTicketUpdate={handleTicketUpdate} />
        </div>

        {/* Tabs and Content Area */}
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto px-3 sm:px-4 pb-6">
          <TabsContainer ticket={ticket} onVisitCreated={handleVisitCreated} />
        </div>
      </div>

      {/* Right Sidebar Card (expands to fit content, never scrollable) */}
      <div className="hidden lg:flex flex-col w-[24vw] min-w-[260px] max-w-[340px] p-2 lg:mt-4 lg:h-[calc(100vh-1rem)] overflow-y-auto">
        <RightSidebarCardContainer ticket={ticket} onTicketUpdate={handleTicketUpdate} />
      </div>
    </div>
  );
}
