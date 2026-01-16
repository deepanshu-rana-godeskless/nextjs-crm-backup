"use client";

import { useEffect, useRef, useState } from "react";
type OpenTokVideoProps = {
    creds: any;
    small?: boolean;
    requesterName?: string | null | undefined;
};
export default function OpenTokVideo({ creds, small = false, requesterName }: OpenTokVideoProps) {
    const publisherRef = useRef<HTMLDivElement | null>(null);
    const subscriberRef = useRef<HTMLDivElement | null>(null);

    const [sdkReady, setSdkReady] = useState(false);

    useEffect(() => {
        if (!creds) return;

        if (window.OT) {
            setSdkReady(true);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://static.opentok.com/v2/js/opentok.min.js";
        script.onload = () => setSdkReady(true);
        document.body.appendChild(script);
    }, [creds]);

    useEffect(() => {
        if (!sdkReady || !creds) return;

        const { apiKey, sessionId, token } = creds;
        const OT = window.OT;

        if (!window.currentOTSession) {
            window.currentOTSession = OT.initSession(apiKey, sessionId);
        }

        const session = window.currentOTSession;

        const attachSubscriber = () => {
            if (
                subscriberRef.current &&
                window.currentSubscriber &&
                window.currentSubscriber.element
            ) {
                subscriberRef.current.innerHTML = "";
                subscriberRef.current.appendChild(
                    window.currentSubscriber.element
                );
            }
        };

        const streamCreatedHandler = (event: any) => {
            if (window.currentSubscriber) return;

            window.currentStream = event.stream;

            window.currentSubscriber = session.subscribe(
                event.stream,
                subscriberRef.current,
                {
                    insertMode: "append",
                    width: "100%",
                    height: "100%",
                    fitMode: "cover",
                    style: {
                        nameDisplayMode: "off", // 🔥 hide OpenTok label
                    },
                }
            );
        };

        session.on("streamCreated", streamCreatedHandler);

        if (!session.isConnected()) {
            session.connect(token, (err: any) => {
                if (err) {
                    console.error(err);
                    return;
                }

                if (!window.currentPublisher && publisherRef.current) {
                    window.currentPublisher = OT.initPublisher(
                        publisherRef.current,
                        {
                            insertMode: "append",
                            width: "100%",
                            height: "100%",
                            fitMode: "cover",
                            style: {
                                buttonDisplayMode: "off",
                            },
                        },
                        () => {
                            session.publish(window.currentPublisher);
                        }
                    );
                }
            });
        } else {
            // 🔥 Reattach publisher
            if (publisherRef.current && window.currentPublisher?.element) {
                publisherRef.current.innerHTML = "";
                publisherRef.current.appendChild(
                    window.currentPublisher.element
                );
            }

            // 🔥 Reattach subscriber
            attachSubscriber();
        }

        return () => {
            session.off("streamCreated", streamCreatedHandler);
        };
    }, [sdkReady, creds]);


    return (
        <div className="relative w-full h-full bg-black overflow-hidden">
            {/* SUBSCRIBER (REMOTE) — FULL SIZE */}
            <div
                ref={subscriberRef}
                className="absolute inset-0 bg-black"
            />

            {/* PUBLISHER (SELF) — SMALL OVERLAY */}
            <div
                ref={publisherRef}
                className={`
        absolute z-10 bg-black rounded-md overflow-hidden
        ${small
                        ? "bottom-2 right-2 w-20 h-28"
                        : "bottom-4 right-4 w-48 h-64"}
      `}
            />
        </div>
    );

}