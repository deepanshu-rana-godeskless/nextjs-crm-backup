
"use client";
import { ReactNode, useRef, useState } from "react";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import ClientLayout from "@/app/(main)/core/ClientLayout";
import VideoCallContainer from "./tickets/[ticket_id]/components/containers/engage/video-call-container";
import { useVideoCallStore } from "@/stores/videoCallStore";
import { useEffect } from "react";
import { useNotificationSocket } from "@/app/(main)/core/hooks/useNotificationSocket";
import { Phone, PhoneOff } from "lucide-react";
import { toast, Toaster } from "sonner"; // or your toast lib
import { useTicketSocket } from "./tickets/[ticket_id]/hooks/useTicketSocket";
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
    setToken(t ?? "");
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
  useNotificationSocket(token ?? undefined, (data) => {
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
          (t) => {
            const callType = data?.message?.type;

            const callerLabel =
              callType === "FA_to_D_video_call"
                ? "Field Agent"
                : callType === "C_to_D_video_call"
                  ? "Customer"
                  : "Caller";

            return (
              <div className="bg-background border border-border shadow-xl rounded-xl px-4 py-3 w-[440px] flex items-center justify-between gap-4">
                {/* Left Section */}
                <div className="flex items-center gap-3 min-w-0">
                  {/* Avatar */}
                  <div className="h-11 w-11 rounded-full overflow-hidden bg-muted flex-shrink-0">
                    {data?.message?.profile_pic ? (
                      <img
                        src={data.message.profile_pic}
                        alt={data.message.full_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-sm font-medium text-muted-foreground">
                        {data?.message?.full_name?.[0]}
                      </div>
                    )}
                  </div>

                  {/* Text */}
                  <div className="flex flex-col leading-tight min-w-0 gap-0.5">
                    <p className="text-sm font-semibold tracking-wide text-muted-foreground">
                      Incoming Video Call
                    </p>

                    <p className="text-md font-semibold text-foreground truncate">
                      {data?.message?.full_name}
                    </p>

                    <p className="text-sm text-muted-foreground truncate">
                      {callerLabel}
                      {data?.message?.ticket_id && (
                        <> • Ticket #{data.message.ticket_id}</>
                      )}
                      {data?.message?.visit_id && (
                        <> • Visit #{data.message.visit_id}</>
                      )}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => {
                      stopRingtone();
                      handleCallSession(data?.message?.id, token);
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
                    }}
                    className="h-10 w-10 rounded-full bg-green-600 text-white flex items-center justify-center hover:bg-green-700 transition"
                  >
                    <Phone className="h-5 w-5" />
                  </button>

                  <button
                    onClick={() => {
                      stopRingtone();
                      toast.dismiss(t);
                      handleDeleteSession(data?.message?.id, token);
                      endCall();
                    }}
                    className="h-10 w-10 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition"
                  >
                    <Phone className="h-5 w-5 rotate-225 scale-x-[-1]" />
                  </button>
                </div>
              </div>
            );
          },
          {
            duration: 30000,
            position: "top-center",
            onAutoClose: stopRingtone,
          }
        );
      }

      if (data?.message?.status === 6 || data?.message?.status === 1 || data?.message?.status === 2) {
        if (incomingCallToastId.current) {
          toast.dismiss(incomingCallToastId.current);
          incomingCallToastId.current = null;
          stopRingtone();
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
        }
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
            visitId={videoData?.message?.visit_id}
          />
        )}
      </ClientLayout>
    </>
  );
}