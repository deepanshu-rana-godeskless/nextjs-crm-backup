import { create } from "zustand";

type TicketEvent = any;

interface TicketSocketStore {
  lastEvent: TicketEvent | null;
  setLastEvent: (data: TicketEvent) => void;
}

export const useTicketSocketStore = create<TicketSocketStore>((set) => ({
  lastEvent: null,
  setLastEvent: (data) => set({ lastEvent: data }),
}));
