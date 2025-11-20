import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, User, Phone, Mail, Clock } from "lucide-react";
import type { TicketDetails } from '../../types/ticket-details';

interface RightSidebarCardProps {
  ticket: TicketDetails | null;
}

function getPriorityVariant(priority: string) {
  switch (priority?.toLowerCase()) {
    case 'high':
      return 'destructive' as const;
    case 'medium':
      return 'default' as const;
    case 'low':
      return 'secondary' as const;
    default:
      return 'outline' as const;
  }
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function RightSidebarCard({ ticket }: RightSidebarCardProps) {
  if (!ticket) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Loading ticket details...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Properties Section */}
      <div>
        <h3 className="font-semibold text-sm mb-3">Properties</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <Label className="text-xs text-muted-foreground">Priority</Label>
            <Badge variant={getPriorityVariant(ticket.ticket_priority)} className="text-xs">
              {ticket.ticket_priority}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <Label className="text-xs text-muted-foreground">Type</Label>
            <span className="text-xs">{ticket.ticket_type}</span>
          </div>
          <div className="flex justify-between items-center">
            <Label className="text-xs text-muted-foreground">Source</Label>
            <span className="text-xs">{ticket.source}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Assignment Section */}
      {(ticket.assign_agent || ticket.assign_dispatcher) && (
        <div>
          <h3 className="font-semibold text-sm mb-3">Assignment</h3>
          <div className="space-y-3">
            {ticket.assign_agent && (
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={ticket.assign_agent.profile_pic} />
                  <AvatarFallback className="text-xs">
                    {ticket.assign_agent.first_name?.[0]}{ticket.assign_agent.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{ticket.assign_agent.full_name}</p>
                  <p className="text-xs text-muted-foreground">{ticket.assign_agent.role}</p>
                </div>
              </div>
            )}
            {ticket.assign_dispatcher && (
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={ticket.assign_dispatcher.profile_pic} />
                  <AvatarFallback className="text-xs">
                    {ticket.assign_dispatcher.first_name?.[0]}{ticket.assign_dispatcher.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{ticket.assign_dispatcher.full_name}</p>
                  <p className="text-xs text-muted-foreground">{ticket.assign_dispatcher.role}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <Separator />

      {/* Requester Section */}
      {ticket.requestor_info && (
        <div>
          <h3 className="font-semibold text-sm mb-3">Requester</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <User className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs">{ticket.requestor_info.full_name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs truncate">{ticket.requestor_info.email}</span>
            </div>
            {ticket.requestor_info.phone_number && (
              <div className="flex items-center gap-2">
                <Phone className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs">{ticket.requestor_info.country_code} {ticket.requestor_info.phone_number}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <Separator />

      {/* Details Section */}
      <div>
        <h3 className="font-semibold text-sm mb-3">Details</h3>
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <Clock className="h-3 w-3 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Reported</p>
              <p className="text-xs">{formatDate(ticket.reported_date)}</p>
            </div>
          </div>
          {ticket.location_address && (
            <div className="flex items-start gap-2">
              <MapPin className="h-3 w-3 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="text-xs">
                  {ticket.location_address.location_name || 
                   `${ticket.location_address.city}, ${ticket.location_address.state}`}
                </p>
              </div>
            </div>
          )}
          {ticket.tags && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Tags</p>
              <div className="flex flex-wrap gap-1">
                {ticket.tags.split(',').map((tag, index) => (
                  <Badge key={index} variant="outline" className="text-xs px-1 py-0">
                    {tag.trim()}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Separator />

      {/* Actions */}
      <div className="space-y-2">
        <Button size="sm" className="w-full">
          Update Ticket
        </Button>
        <Button size="sm" variant="outline" className="w-full">
          Add Note
        </Button>
      </div>
    </div>
  );
}
