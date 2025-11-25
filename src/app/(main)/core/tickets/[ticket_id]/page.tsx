// Main page for /core/tickets/[ticket_id]
// Follows Next.js App Router conventions

import { getTicketDetails } from './services';
import type { TicketDetails } from './types';

export default async function TicketDetailsPage({ params }: { params: { ticket_id: string } }) {
  // Fetch ticket details (replace with actual data fetching logic)
  const ticket: TicketDetails = await getTicketDetails(params.ticket_id, 'TOKEN_HERE');

  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold mb-4">Ticket #{ticket.id}</h1>
      <p className="mb-2">{ticket.title}</p>
      <p className="mb-2">Status: {ticket.status}</p>
      <p className="mb-2">Priority: {ticket.priority}</p>
      <p className="mb-2">Created: {ticket.created_at}</p>
      <p className="mb-2">Updated: {ticket.updated_at}</p>
      {/* Add more details and components as needed */}
    </main>
  );
}
