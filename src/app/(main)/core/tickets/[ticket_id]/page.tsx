// Main page for /core/tickets/[ticket_id]
// Follows Next.js App Router conventions

import { getTicketDetails } from './services';
import type { TicketDetails } from './types';

export default async function TicketDetailsPage({ params }: { params: { ticket_id: string } }) {
  // Fetch ticket details (replace with actual data fetching logic)
  const ticket: TicketDetails = await getTicketDetails(params.ticket_id, 'TOKEN_HERE');

  return(
    <div className="w-full">
      <TicketDetailsLayout />
    </div>
  )
}
