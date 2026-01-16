import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import OpenTokVideo from "./OpenTokVideo";
import { stopOpenTokCall } from "../../../../../../../../lib/opentokCleanup";
import { useState } from "react";
import { Maximize2, Mic, MicOff, Minimize2, Phone, Video, VideoOff } from "lucide-react";

interface VideoCallContainerProps {
    showVideoModal: boolean;
    setShowVideoModal: (v: boolean) => void;
    showPip: boolean;
    setShowPip: (v: boolean) => void;
    ticketId?: string | number | null | undefined;
    requesterName?: string | null | undefined;
    videoURL?: string;
    opponentId?: string | number | null | undefined;
    videoCredentials?: {
        apiKey: string;
        id: number;
        sessionId: string;
        token: string;
    } | null;
    resetCallState?: () => void;
    endCall?: () => void;
    onDeleteSession: (id: number, token: string) => Promise<void>;
    authToken: string;
    visitId: string;
}

export default function VideoCallContainer({
    showVideoModal,
    setShowVideoModal,
    showPip,
    setShowPip,
    ticketId,
    requesterName,
    opponentId,
    videoCredentials,
    resetCallState,
    endCall,
    onDeleteSession,
    authToken, visitId
}: VideoCallContainerProps) {
    const isOpen = showVideoModal || showPip;
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);

    if (!isOpen) return null;
    const toggleMute = () => {
        const publisher = (window as any).currentPublisher;
        if (!publisher) return;

        const next = !isMuted;
        publisher.publishAudio(!next); // false = mute
        setIsMuted(next);
    };

    const toggleVideo = () => {
        const publisher = (window as any).currentPublisher;
        if (!publisher) return;

        const next = !isVideoOff;
        publisher.publishVideo(!next); // false = video off
        setIsVideoOff(next);
    };

    return (
        <div>
            {showVideoModal && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => {
                        setShowVideoModal(false);
                        setShowPip(true);
                    }}
                >
                    <Card
                        className="relative w-full max-w-7xl bg-card shadow-xl rounded-xl gap-2 py-4"
                        onClick={(e) => e.stopPropagation()}
                    >


                        <CardHeader>
                            <div className="flex flex-col gap-1">
                                <h2 className="text-lg font-semibold">
                                    Video Call from {requesterName}
                                </h2>
                                <span className="text-sm text-muted-foreground">
                                    Ticket Id {ticketId}
                                    {visitId && ` • Visit Id ${visitId}`}
                                </span>
                            </div>
                        </CardHeader>

                        <CardContent>
                            <div className="w-full h-[600px] bg-neutral-200 dark:bg-neutral-800 rounded-lg overflow-hidden">
                                {videoCredentials && <OpenTokVideo creds={videoCredentials} requesterName={requesterName} />}
                            </div>
                        </CardContent>

                        <CardFooter className="relative flex items-center py-3">
                            {/* CENTER — Call Controls */}
                            <div className="absolute left-1/2 -translate-x-1/2 flex gap-3">
                                <Button
                                    variant="secondary"
                                    onClick={toggleMute}
                                    size="lg"
                                >
                                    {isMuted ? <MicOff className="size-6" /> : <Mic className="size-6" />}
                                </Button>

                                <Button
                                    variant="secondary"
                                    onClick={toggleVideo}
                                    size="lg"
                                >
                                    {isVideoOff ? <VideoOff className="size-6" /> : <Video className="size-6" />}
                                </Button>

                                <Button
                                    variant="destructive"
                                    size="lg"
                                    onClick={() => {
                                        setShowVideoModal(false);
                                        setShowPip(false);
                                        stopOpenTokCall();
                                        if (videoCredentials?.id) {
                                            onDeleteSession(Number(videoCredentials.id), authToken);
                                        }
                                    }}
                                >
                                    <Phone className="rotate-[135deg] size-6" size={100} />
                                </Button>
                            </div>

                            {/* RIGHT — Minimize */}
                            <div className="ml-auto">
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    onClick={() => {
                                        setShowVideoModal(false);
                                        setShowPip(true);
                                    }}
                                >
                                    <Minimize2 className="size-6" />
                                </Button>
                            </div>
                        </CardFooter>


                    </Card>
                </div>
            )}

            {showPip && (
                <div
                    className="fixed bottom-5 right-8 bg-card shadow-lg rounded-xl z-50 overflow-hidden border flex flex-col"
                    style={{ width: "400px", height: "280px" }}
                >
                    <div className="flex items-center justify-between px-2 py-1 border-b bg-card gap-1">
                        <p className="text-[14px] font-medium leading-none">Video Call from {requesterName}</p>

                        <div className="flex gap-2">
                            <Button
                                variant="secondary"
                                onClick={toggleMute}
                                size="sm"

                            >
                                {isMuted ? <MicOff /> : <Mic />}
                            </Button>

                            <Button
                                variant="secondary"
                                onClick={toggleVideo}
                                size="sm"
                            >
                                {isVideoOff ? <VideoOff /> : <Video />}
                            </Button>

                            <Button
                                onClick={() => {
                                    setShowPip(false);
                                    stopOpenTokCall();
                                    if (videoCredentials?.id) {
                                        onDeleteSession(Number(videoCredentials.id), authToken);
                                    }
                                }}
                                size="sm"
                                className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded"
                            >
                                <Phone className="rotate-135" />
                            </Button>
                        </div>
                    </div>


                    <div
                        className="flex-1 bg-neutral-300 dark:bg-neutral-800 overflow-hidden relative cursor-pointer"
                        onClick={() => {
                            setShowPip(false);
                            setShowVideoModal(true);
                        }}
                    >
                        {videoCredentials && <OpenTokVideo creds={videoCredentials} small requesterName={requesterName}/>}
                        <p className="absolute bottom-1 right-1 text-[10px] bg-black/50 text-white px-1.5 py-0.5 rounded">
                            <Maximize2 />
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}