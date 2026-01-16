import React from 'react';
import RightSidebarCard from '../views/right-sidebar-card-view';
import { TicketDetails } from '../../types/ticket-details';

export default function RightSidebarCardContainer({ ticket, onTicketUpdate}: { ticket: TicketDetails | null; onTicketUpdate?: (updatedTicket: any) => void;}) {
  return <RightSidebarCard ticket={ticket} onTicketUpdate={onTicketUpdate} />;
}
