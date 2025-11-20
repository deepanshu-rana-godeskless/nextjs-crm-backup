// Utility functions for ticket details page
// Follows project utility conventions

export function formatTicketStatus(status: string): string {
  switch (status) {
    case 'open': return 'Open';
    case 'closed': return 'Closed';
    default: return status;
  }
}

// Add more helpers as needed
