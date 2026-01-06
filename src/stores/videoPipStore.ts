import { create } from "zustand";
import { persist } from "zustand/middleware";

interface VideoCallState {
  showVideoModal: boolean;
  showPip: boolean;
  setShowVideoModal: (v: boolean) => void;
  setShowPip: (v: boolean) => void;
}

export const useVideoCallStore = create<VideoCallState>()(
  persist(
    (set) => ({
      showVideoModal: false,
      showPip: false,
      setShowVideoModal: (v) => set({ showVideoModal: v }),
      setShowPip: (v) => set({ showPip: v }),
    }),
    {
      name: "video-call-storage", // key for localStorage
      partialize: (state) => ({
        showPip: state.showPip,
        showVideoModal: state.showVideoModal,
      }),
    }
  )
);