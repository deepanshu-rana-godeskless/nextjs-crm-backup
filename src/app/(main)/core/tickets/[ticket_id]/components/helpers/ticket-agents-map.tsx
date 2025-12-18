import * as React from "react";
import {
    GoogleMap,
    Marker,
    useJsApiLoader,
    Polyline,
    InfoWindow,
} from "@react-google-maps/api";

import TicketMarker from "../../assets/ticket.svg";
import AgentMarker from "../../assets/field-agent.svg";

import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { darkMapStyle } from "../../lib/ticket-details-utils";

const containerStyle = {
    width: "100%",
    height: "320px",
};

export interface TicketLocation {
    lat: number;
    lng: number;
    address?: string;
}

export interface AgentMarker {
    agent_id: string | number;
    lat: number;
    lng: number;
    name: string;
    status?: string; // "available" | "away"
}

interface TicketAgentsMapProps {
    ticketLocation: TicketLocation;
    agents: AgentMarker[];
}

export const TicketAgentsMap: React.FC<TicketAgentsMapProps> = ({
    ticketLocation,
    agents,
}) => {
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
        libraries: ["places"],
    });

    /* ---------------- Theme (from preferences store) ---------------- */
    const themeMode = usePreferencesStore((s) => s.themeMode);

    /* ---------------- Memoized map options ---------------- */

const mapOptions = React.useMemo<google.maps.MapOptions>(() => ({
    styles: themeMode === "dark" ? darkMapStyle : undefined,
    clickableIcons: false,
    gestureHandling: "greedy",

    mapTypeId: "terrain",

    mapTypeControl: true,
    mapTypeControlOptions: {
        style: "dropdown_menu",
        position: "top_left",
    },
}), [themeMode]);



    const [selectedAgent, setSelectedAgent] =
        React.useState<AgentMarker | null>(null);
    const [routePath, setRoutePath] = React.useState<
        google.maps.LatLngLiteral[]
    >([]);
    const [eta, setEta] = React.useState<string | null>(null);
    const [directionsError, setDirectionsError] =
        React.useState<string | null>(null);
    const [loadingRoute, setLoadingRoute] = React.useState(false);

    const mapRef = React.useRef<google.maps.Map | null>(null);

    /* ------------------------- Fetch route + ETA ------------------------- */
    React.useEffect(() => {
        if (!selectedAgent || !isLoaded) {
            setRoutePath([]);
            setEta(null);
            setDirectionsError(null);
            return;
        }

        setLoadingRoute(true);

        const directionsService = new window.google.maps.DirectionsService();

        directionsService.route(
            {
                origin: { lat: selectedAgent.lat, lng: selectedAgent.lng },
                destination: {
                    lat: ticketLocation.lat,
                    lng: ticketLocation.lng,
                },
                travelMode: window.google.maps.TravelMode.DRIVING,
            },
            (result, status) => {
                setLoadingRoute(false);

                if (status === "OK" && result?.routes?.[0]) {
                    const leg = result.routes[0].legs[0];
                    setEta(leg.duration?.text || null);

                    const path = result.routes[0].overview_path.map((p) => ({
                        lat: p.lat(),
                        lng: p.lng(),
                    }));

                    setRoutePath(path);
                    setDirectionsError(null);

                    if (mapRef.current && path.length > 0) {
                        mapRef.current.panTo(path[Math.floor(path.length / 2)]);
                    }
                } else {
                    setEta(null);
                    setRoutePath([]);
                    setDirectionsError("Could not fetch route.");
                }
            }
        );
    }, [selectedAgent, ticketLocation, isLoaded]);

    if (!isLoaded) {
        return (
            <div className="text-xs text-muted-foreground">
                Loading map…
            </div>
        );
    }

    return (
        <div className="relative w-full rounded-2xl overflow-hidden border bg-background shadow-sm">
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={{
                    lat: ticketLocation.lat,
                    lng: ticketLocation.lng,
                }}
                zoom={13}
                options={mapOptions}
                onLoad={(map) => (mapRef.current = map)}
            >
                {/* ---------------- Ticket Marker ---------------- */}
                <Marker
                    position={{
                        lat: ticketLocation.lat,
                        lng: ticketLocation.lng,
                    }}
                    icon={{
                        url: TicketMarker.src,
                        scaledSize: new window.google.maps.Size(40, 40),
                        anchor: new window.google.maps.Point(20, 40),
                    }}
                />

                {/* ---------------- Agent Markers ---------------- */}
                {agents.map((agent) => (
                    <Marker
                        key={agent.agent_id}
                        position={{ lat: agent.lat, lng: agent.lng }}
                        icon={{
                            url: AgentMarker.src,
                            scaledSize: new window.google.maps.Size(32, 32),
                            anchor: new window.google.maps.Point(16, 16),
                        }}
                        title={agent.name}
                        onClick={() => setSelectedAgent(agent)}
                    />
                ))}

                {/* ---------------- Route Polyline ---------------- */}
                {routePath.length > 0 && (
                    <Polyline
                        path={routePath}
                        options={{
                            strokeColor: "#4285F4",
                            strokeOpacity: 0.9,
                            strokeWeight: 5,
                            zIndex: 2,
                        }}
                    />
                )}

                {/* ---------------- Agent InfoWindow ---------------- */}
                {selectedAgent && (
                    <InfoWindow
                        position={{
                            lat: selectedAgent.lat,
                            lng: selectedAgent.lng,
                        }}
                        onCloseClick={() => {
                            setSelectedAgent(null);
                            setRoutePath([]);
                            setEta(null);
                            setDirectionsError(null);
                        }}
                    >
                        <div className="min-w-[200px] space-y-1">
                            <div className="font-semibold text-sm">
                                {selectedAgent.name}
                            </div>

                            {selectedAgent.status && (
                                <div className="text-xs text-muted-foreground">
                                    {selectedAgent.status}
                                </div>
                            )}

                            {loadingRoute && (
                                <div className="text-xs text-muted-foreground">
                                    Calculating route…
                                </div>
                            )}

                            {directionsError && (
                                <div className="text-xs text-red-500">
                                    {directionsError}
                                </div>
                            )}

                            {eta && !loadingRoute && (
                                <div className="text-xs font-medium text-green-600">
                                    ETA: {eta}
                                </div>
                            )}
                        </div>
                    </InfoWindow>
                )}
            </GoogleMap>
        </div>
    );
};

export default TicketAgentsMap;
