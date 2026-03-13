"use client";

import {
    GoogleMap,
    InfoWindowF,
} from "@react-google-maps/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes"
import { OverlayViewF } from "@react-google-maps/api";
import { useEffect, useState } from "react";
import React from "react";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { darkMapStyle } from "../../lib/map-style";
const containerStyle = { width: "100%", height: "100%" };

export default function MapView({
    agents,
    selectedAgent,
    setSelectedAgent,
    mode,
    refreshKey
}: any) {
    const themeMode = usePreferencesStore((s) => s.themeMode);
    const [map, setMap] = useState<google.maps.Map | null>(null);
    const [center, setCenter] = useState({
        lat: 18.5204,
        lng: 73.8567,
    });
    useEffect(() => {
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setCenter({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                });
            },
            () => {
            }
        );
    }, []);
    useEffect(() => {
        if (!map || !selectedAgent) return;
        if (selectedAgent.lat == null || selectedAgent.lng == null) return;

        map.panTo({
            lat: selectedAgent.lat,
            lng: selectedAgent.lng,
        });

        map.setZoom(Math.max(map.getZoom() ?? 12, 14));
    }, [selectedAgent, map]);
    useEffect(() => {
        if (!map) return;

        if (selectedAgent && selectedAgent.lat != null && selectedAgent.lng != null) {
            map.panTo({
                lat: selectedAgent.lat,
                lng: selectedAgent.lng,
            });
        } else {
            map.panTo(center);
        }
    }, [refreshKey]);
    const mapOptions = React.useMemo<google.maps.MapOptions>(
        () => ({
            styles: themeMode === "dark" ? darkMapStyle : undefined,
            clickableIcons: false,
            gestureHandling: "greedy",
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,

            padding: {
                left: 40
            }
        }),
        [themeMode]
    )

    function getInitials(name: string) {
        if (!name) return "";

        const words = name
            .split(" ")
            .filter((w) => /^[A-Za-z]/.test(w));

        if (words.length === 1) {
            return words[0][0].toUpperCase();
        }

        return (words[0][0] + words[1][0]).toUpperCase();
    }

    function AgentMarker({ agent, onClick }: any) {
        const [imgError, setImgError] = useState(false)

        const statusBorder =
            mode === "customers"
                ? "border-blue-500"
                : agent.status === "available"
                    ? "border-green-700"
                    : "border-destructive";

        const statusStem =
            mode === "customers"
                ? "bg-blue-500"
                : agent.status === "available"
                    ? "bg-emerald-700"
                    : "bg-destructive";

        return (
            <div
                className="flex flex-col items-center cursor-pointer group"
                onClick={(e) => {
                    e.stopPropagation()
                    onClick()
                }}
            >

                {/* Avatar */}
                <div
                    className={`w-10 h-10 rounded-full border-3 ${statusBorder}
        overflow-hidden shadow-md
        bg-muted
        flex items-center justify-center
        text-xs font-semibold text-foreground
        transition-transform group-hover:scale-110`}
                >
                    {!imgError && agent.avatar ? (
                        <img
                            src={agent.avatar}
                            alt={agent.name}
                            className="w-full h-full object-cover"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        getInitials(agent.name)
                    )}
                </div>

                {/* Stem */}
                <div
                    className={`w-[3px] h-5 ${statusStem} rounded-full`}
                />

            </div>
        )
    }

    return (
        <div className="w-full h-full flex-1">
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={12}
                onLoad={(mapInstance) => setMap(mapInstance)}

                options={mapOptions}>

                <>
                    {agents.map((agent: any) => {
                        if (agent.lat == null || agent.lng == null) return null;
                        return (
                            <OverlayViewF
                                key={agent.id}
                                position={{ lat: agent.lat, lng: agent.lng }}
                                mapPaneName="overlayMouseTarget"
                            >
                                <AgentMarker
                                    agent={agent}
                                    onClick={() => setSelectedAgent(agent)}
                                />
                            </OverlayViewF>
                        );
                    })}
                </>

                {selectedAgent && selectedAgent.lat != null && selectedAgent.lng != null && !isNaN(Number(selectedAgent.lat)) && !isNaN(Number(selectedAgent.lng)) && (
                    <OverlayViewF
                        position={{
                            lat: selectedAgent.lat,
                            lng: selectedAgent.lng,
                        }}
                        mapPaneName="overlayMouseTarget"
                    >
                        <div
                            className="relative -translate-x-1/2 -translate-y-full"
                            onClick={(e) => e.stopPropagation()}
                        >

                            <div className="w-[250] rounded-xl border bg-background text-foreground shadow-lg p-4 py-4 space-y-3">

                                <div className="flex justify-between items-start">
                                    <p className="font-semibold text-sm">
                                        {selectedAgent.name}
                                    </p>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedAgent(null);
                                        }}
                                        className="text-muted-foreground hover:text-foreground curser-pointer"
                                    >
                                        ✕
                                    </button>
                                </div>
                                {selectedAgent.status && (
                                    <p className="text-xs text-primary capitalize">
                                        Availability Status: {"  "}

                                        <Badge
                                            variant="outline"
                                            className="
                                                            shrink-0
                                                            font-semibold
                                                            text-xs
                                                            px-2.5 py-1
                                                            rounded-md
                                                            bg-primary/10
                                                            text-primary
                                                        "
                                        >
                                            {selectedAgent.status}
                                        </Badge>
                                    </p>
                                )}
                                {selectedAgent.location && (
                                    <p className="text-xs text-muted-foreground">
                                        📍 {selectedAgent.location}
                                    </p>
                                )}
                                {Array.isArray(selectedAgent.skills) && selectedAgent.skills.length > 0 && (
                                    <div className="flex gap-1 flex-wrap">
                                        {selectedAgent.skills.map((s: string) => (
                                            <Badge key={s} variant="secondary" className="text-[10px]">
                                                {s}
                                            </Badge>
                                        ))}
                                    </div>
                                )}


                            </div>

                            <div className="w-3 h-3 bg-background border-r border-b rotate-45 absolute left-1/2 -bottom-1 translate-x-[-50%]" />

                        </div>
                    </OverlayViewF>
                )}
            </GoogleMap>
        </div>
    );
}