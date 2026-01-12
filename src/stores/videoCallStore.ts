import { create } from "zustand";
import { stopOpenTokCall } from "@/lib/opentokCleanup";

interface VideoCallState {
  showVideoModal: boolean;
  showPip: boolean;
  callActive: boolean;

  ticketId?: number | string | null;
  requesterName?: string | null;
  opponentId?: number | string | null;

  setShowVideoModal: (v: boolean) => void;
  setShowPip: (v: boolean) => void;

  startCall: (info: {
    ticketId?: number | null;
    requesterName?: string | null;
    opponentId?: number | null;
  }) => void;

  endCall: () => void;
}

export const useVideoCallStore = create<VideoCallState>((set) => ({
  showVideoModal: false,
  showPip: false,
  callActive: false,

  ticketId: null,
  requesterName: null,
  opponentId: null,

  setShowVideoModal: (v) => set({ showVideoModal: v }),
  setShowPip: (v) => set({ showPip: v }),

  // 🔥 THIS opens the modal correctly
  startCall: (info) =>
    set({
      callActive: true,
      showVideoModal: true,
      showPip: false,
      ...info,
    }),

  // 🔥 THIS closes everything + stops camera
  endCall: () => {
    stopOpenTokCall();

    set({
      callActive: false,
      showVideoModal: false,
      showPip: false,
      ticketId: null,
      requesterName: null,
      opponentId: null,
    });
  },
}));