// app/core/tickets/[ticket_id]/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import type { TicketDetailsResponse } from "./types/ticket-details";
import { authUtils } from "@/lib/auth-utils";
import TicketDetailsLayout from './components/containers/ticket-details-layout';

export default function TicketDetailsPage() {
  const params = useParams();
  const ticketId = params.ticket_id as string;

  const [ticket, setTicket] = useState<TicketDetailsResponse["data"][0] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  return(
    <div className="h-screen w-full overflow-hidden ">
      <TicketDetailsLayout />
    </div>
  )
}