import React from 'react';
import RightSidebarCard from '../views/right-sidebar-card-view';
import { TicketDetails } from '../../types/ticket-details';

export default function RightSidebarCardContainer({ ticket }: { ticket: TicketDetails | null }) {
  return <RightSidebarCard ticket={ticket} />;
}
