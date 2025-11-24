import React, { useState, useEffect } from 'react';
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

  useEffect(() => {
    async function fetchTicket() {
      try {
        const token = authUtils.getToken();
        if (!token) return;

        const response = await getTicketDetails(token, ticketId);
        if (response.status && response.data?.[0]) {
          setTicket(response.data[0]);
        }
      } catch (error) {
        console.error('Failed to fetch ticket:', error);
      } finally {
        setLoading(false);
      }
    }

    if (ticketId) fetchTicket();
  }, [ticketId]);

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <SpinnerCustom />
      </div>

    );
  }

  return (
    <div className="flex bg-background text-foreground w-full h-full overflow-hidden">
      {/* Main Content Area */}
      <div className="flex flex-col flex-1 h-full overflow-hidden">
        {/* Top Card */}
        <div className="w-full p-2 flex-shrink-0">
          <TopCardContainer ticket={ticket} />
        </div>

        {/* Tabs and Content Area */}
        <div className="flex-1 px-4 pb-4 overflow-hidden">
          <TabsContainer ticket={ticket} />
        </div>
      </div>

      {/* Right Sidebar Card (full height, fixed width) */}
      <div className="hidden lg:flex flex-col h-full w-[22vw] min-w-[200px] max-w-[300px] flex-shrink-0 p-2">
          <RightSidebarCardContainer ticket={ticket} />
      </div>
    </div>
  );
}
