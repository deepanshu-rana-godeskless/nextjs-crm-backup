// Types for ticket details page
// Follows project type conventions

export interface TicketDetails {
  id: string | number;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
}