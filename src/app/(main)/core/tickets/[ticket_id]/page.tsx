// app/core/tickets/[ticket_id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { getTicketDetails } from "./services";
import type { TicketDetailsResponse } from "./types/ticket-details";
import { authUtils } from "@/lib/auth-utils";
import TicketDetailsLayout from './components/containers/ticket-details-layout';

export default function TicketDetailsPage() {
  const params = useParams();
  const ticketId = params.ticket_id as string;

  const [ticket, setTicket] = useState<TicketDetailsResponse["data"][0] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTicket() {
      if (!ticketId) return;

      try {
        setLoading(true);
        setError(null);

        const token = authUtils.getToken();

        if (!token) {
          setError("You are not authenticated");
          setLoading(false);
          return;
        }

        const response: TicketDetailsResponse = await getTicketDetails(token, ticketId);

        if (!response.status || !response.data?.[0]) {
          setError("Ticket not found");
        } else {
          setTicket(response.data[0]);
        }
      } catch (err: any) {
        console.error("Failed to load ticket:", err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    fetchTicket();
  }, [ticketId]);

  return(
    <div className="h-screen w-full overflow-hidden ">
      <TicketDetailsLayout />
    </div>
  )
}