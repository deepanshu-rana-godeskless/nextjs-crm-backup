"use client";
import { ReactNode, useRef, useState } from "react";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import ClientLayout from "@/app/(main)/core/ClientLayout";
import VideoCallContainer from "./tickets/[ticket_id]/components/containers/engage/video-call-container";
import { useVideoCallStore } from "../../../stores/videoCallStore";
import { useEffect } from "react";
import { useNotificationSocket } from "../../../hooks/useNotificationSocket";
 
import { toast, Toaster } from "sonner"; // or your toast lib
import { useTicketSocket } from "../core/tickets/[ticket_id]/hooks/useTicketSocket";
import { useTicketSocketStore } from "./tickets/stores/ticketSocketStore";
import { sessionDelete, userSessionCheck } from "./tickets/services";
import { playRingtone, stopRingtone } from "@/helper/ringtoneHelper";
export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  // Use client-side state for layout preferences
  const contentLayout = usePreferencesStore((s) => s.contentLayout ?? "centered");
  const variant = usePreferencesStore((s) => s.variant ?? "inset");
  const collapsible = usePreferencesStore((s) => s.collapsible ?? "icon");
  const navbarStyle = usePreferencesStore((s) => s.navbarStyle ?? "scroll");
  const [token, setToken] = useState("");
  const [videoCredentials, setVideoCredentials] = useState<any>(null);
  const [videoData, setVideoData] = useState<any>(null);
  const incomingCallToastId = useRef<string | number | null>(null);
 
  const defaultOpen = false;
  const {
    showVideoModal,
    showPip,
    setShowVideoModal,
    setShowPip,
    ticketId,
    requesterName,
    opponentId,
    startCall, endCall, callActive
  } = useVideoCallStore();
 
  const layoutPreferences = {
    contentLayout,
    variant,
    collapsible,
    navbarStyle,
  };
  useEffect(() => {
    return () => {
      // Auto-close video when leaving layout
      setShowVideoModal(false);
      setShowPip(false);
    };
  }, []);
 
  useEffect(() => {
    const t: string | null = localStorage.getItem("token");
console.log("token in layout", t);
    setToken(t ?? "abcdefg");
  }, []);

  useEffect(() => {
    console.log("video call active status check", videoData);
    if (
      videoData?.message?.is_active === false
    ) {
      stopRingtone();
      endCall();
      if (incomingCallToastId.current) {
        toast.dismiss(incomingCallToastId.current);
        incomingCallToastId.current = null;
      }
    }
  }, [videoData?.message?.is_active]);
  useEffect(() => {
    const unlockAudio = () => {
      playRingtone();   // silent unlock
      stopRingtone();   // immediately stop
      window.removeEventListener("click", unlockAudio);
      console.log("🔓 Audio unlocked");
    };
 
    window.addEventListener("click", unlockAudio);
  }, []);
 
 
 
 
 
 
 
 
  // const token = localStorage.getItem("token");
  useNotificationSocket(token ?? "undefined", (data) => {
    console.log("datadatadatadata", data);
    if (!data) return;
    setVideoData(data);
    const apiKey = data?.message?.api_key;
    const sessionId = data?.message?.session_id;
    const initiaterTokenz = data?.message?.initiator_token;
    const id = data?.message?.id;
    if (data?.message?.type === "D_to_FA_video_call" && (data?.message?.is_active === true)) {
      setShowVideoModal(true);
      startCall({
        ticketId: data?.message?.ticket_id,
        requesterName: data?.message?.full_name,
        opponentId: data?.message?.opponent_id,
      });
      setVideoCredentials({
        apiKey,
        sessionId,
        token: initiaterTokenz,
        id,
        authToken: token,
      });
    }
 
    {
      if (data?.message?.status !== 1 && data?.message?.is_active === true && (data?.message?.type === "C_to_D_video_call" || data?.message?.type === "FA_to_D_video_call")) {
 
        playRingtone(); // 🔔 START
 
        incomingCallToastId.current = toast.custom(
          (t) => (
            <div className="bg-white shadow-xl rounded-xl p-4 w-72 border flex flex-col gap-3">
              {/* Title */}
              <p className="text-sm font-semibold text-gray-900 text-center">
                Incoming call from
              </p>
 
              {/* Message */}
              <p className="text-sm font-semibold text-gray-900 text-center">
                {data?.message_body ||
                  data?.message?.full_name}..
              </p>
 
              {/* Buttons */}
              <div className="flex items-center justify-between mt-2 gap-2">
                <button
                  onClick={() => {
                    // 🔇 stop ringtone
 
                    stopRingtone();
                    handleCallSession(data?.message?.id, token);
                    console.log("Accepted:", data);
                    toast.dismiss(t);
                    setShowVideoModal(true);
                    startCall({
                      ticketId: data?.message?.ticket_id,
                      requesterName: data?.message?.full_name,
                      opponentId: data?.message?.opponent_id,
                    });
                    setVideoCredentials({
                      apiKey,
                      sessionId,
                      token: initiaterTokenz,
                      id,
                      authToken: token,
                    });
                    // TODO: add your accept logic here
                  }}
                  className="flex-1 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition"
                >
                  Accept
                </button>
 
                <button
                  onClick={() => {
                    // 🔇 stop ringtone
 
                    stopRingtone();
 
                    console.log("Rejected:", data);
                    console.log("sessionID:", data?.message?.id);
                    toast.dismiss(t);
                    handleDeleteSession(data?.message?.id, token);
                    endCall();
                    // TODO: add your reject logic here
                  }}
                  className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition"
                >
                  Reject
                </button>
              </div>
            </div>
          ),
          {
            duration: 30000,
            position: "top-center",
 
            // 🔥 IMPORTANT: stop ringtone if toast auto-closes
            onAutoClose: stopRingtone, // 🔕 SAFETY
          }
        )
      }
 
      if (data?.message?.status === 6 || data?.message?.status === 1 || data?.message?.status === 2) {
        if (incomingCallToastId.current) {
          toast.dismiss(incomingCallToastId.current);
          incomingCallToastId.current = null;
          stopRingtone();
          // if (data?.message?.message_body) {
          toast.custom(
            (t) => (
              <div className="bg-white shadow-xl rounded-xl p-4 w-72 border flex flex-col gap-3">
                <span className="text-sm font-semibold text-gray-900 text-center">
                  <p>
 
                    {data?.message?.status === 6
                      ? "Call disconnected successfully"
                      : data?.message?.status === 1 && (data?.message?.is_reject === false || data?.message?.is_reject === null)
                        ? "User is on another call" : data?.message?.status === 1 && data?.message?.is_reject === true ? "Call is Rejected"
                          : data?.message?.status === 2 ? "Call is Rejected" : ""}
                  </p>
 
                </span>
              </div>
            ),
            { duration: 5000, position: "top-center" }
          );
          // }
 
        }
        // data?.message?.is_active == false && handleDeleteSession(data?.message?.id, token);
      }
 
 
    }
  });
 
  const handleDeleteSession = async (sessionId: number, token: string) => {
    try {
      const resp = await sessionDelete(token, sessionId || 0);
      if (resp.status && resp.data?.[0]) {
 
      }
    } catch (error) {
      console.error("Error fetching PCC Numbers:", error);
    }
  };
 
  const handleCallSession = async (sessionId: number, token: string,) => {
    try {
      const resp = await userSessionCheck(token, sessionId || 0);
      if (resp.status && resp.data?.[0]) {
        console.log("CAll Handled Successfully ", resp.data?.[0]);
      }
    } catch (error) {
      console.error("Error fetching PCC Numbers:", error);
    }
  };
  console.log("Global Ticket Socket", ticketId)
  // const lastEvent = useTicketSocketStore((s) => s.lastEvent);
 
  // useEffect(() => {
  //   if (!lastEvent) return;
 
  //   console.log("GLOBAL TICKET EVENT:", lastEvent);
 
  //   if (lastEvent?.type === "C_to_D_video_call") {
  //     toast.custom(
  //       (t) => (
  //         <div className="bg-white shadow-xl rounded-xl p-4 w-72 border flex flex-col gap-3">
  //           {/* Title */}
  //           <p className="text-sm font-semibold text-gray-900">
  //             {lastEvent?.title || lastEvent?.message?.title || "Incoming Call"}
  //           </p>
 
  //           {/* Message */}
  //           <p className="text-xs text-gray-600 leading-snug">
  //             Incoming Call from {lastEvent?.message_body ||
  //               lastEvent?.message?.message_body ||
  //               lastEvent?.initiator_user?.full_name || "You have a new request."}
  //           </p>
 
  //           {/* Buttons */}
  //           <div className="flex items-center justify-between mt-2 gap-2">
  //             <button
  //               onClick={() => {
  //                 console.log("Accepted:", lastEvent);
  //                 setShowVideoModal(true);
  //                 setShowPip(false);
  //                 toast.dismiss(t);
  //                 // TODO: add your accept logic here
  //               }}
  //               className="flex-1 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition"
  //             >
  //               Accept
  //             </button>
 
  //             <button
  //               onClick={() => {
  //                 console.log("Rejected:", lastEvent);
  //                 toast.dismiss(t);
  //                 // TODO: add your reject logic here
  //               }}
  //               className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition"
  //             >
  //               Reject
  //             </button>
  //           </div>
  //         </div>
  //       ),
  //       { duration: 30000, position: "top-right" }
  //     );
  //   }
 
  //   if (lastEvent?.source === "whatsApp" || lastEvent?.source === "sms") {
  //     // global message notification
  //   }
 
  // }, [lastEvent]);
 
 
  return (
    <>
 
      <ClientLayout defaultOpen={defaultOpen} layoutPreferences={layoutPreferences}>
 
        {children}
        {((callActive && videoData?.message?.is_active == true && (videoData?.message?.type === "C_to_D_video_call" || videoData?.message?.type === "FA_to_D_video_call")) || (videoData?.message?.type === "D_to_FA_video_call" && videoData?.message?.source === "gdcrm")) && (
          <VideoCallContainer
            showVideoModal={showVideoModal}
            setShowVideoModal={setShowVideoModal}
            showPip={showPip}
            setShowPip={setShowPip}
            ticketId={ticketId}
            requesterName={requesterName}
            opponentId={opponentId}
            videoCredentials={videoCredentials}
            onDeleteSession={handleDeleteSession}
            authToken={token}
          />
        )}
      </ClientLayout>
    </>
  );
}