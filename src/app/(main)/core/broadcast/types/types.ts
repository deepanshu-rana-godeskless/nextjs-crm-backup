export interface Group {
  id: number;
  name: string;
}

export interface BroadcastMessage {
  id: number;
  message_text: string;
  sender: number;
  sender_details?: {
    full_name: string;
    group_details: Group[];
  };
  receiver_groups: Group[];
  broadcast_by: string;
  created_at: string;
}

export interface BroadcastResponse {
  next: string | null;
  previous: string | null;
  count: number;
  total_pages: number;
  results: BroadcastMessage[];
}

export interface Group {
  id: number;          // ✅ this is what POST needs
  name: string;        // ✅ show this in UI
  read_only: boolean;
}
