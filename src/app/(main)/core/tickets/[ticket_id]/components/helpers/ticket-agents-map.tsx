import * as React from "react";
import {
    GoogleMap,
    Marker,
    useJsApiLoader,
} from "@react-google-maps/api";

import TicketMarker from "../../assets/ticket.svg";
import AgentMarker from "../../assets/field-agent.svg";

import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { darkMapStyle, TravelModeType, } from "../../lib/ticket-details-utils";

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
    status?: string;
}

interface TicketAgentsMapProps {
    ticketLocation: TicketLocation;
    agents: AgentMarker[];
    travelMode: TravelModeType;
    onAgentRouteChange?: (data: {
        agent: AgentMarker | null;
        eta: string | null;
        loading: boolean;
        error: string | null;
    }) => void;
}

const TicketAgentsMap: React.FC<TicketAgentsMapProps> = ({
    ticketLocation,
    agents,
    travelMode,
    onAgentRouteChange,
}) => {
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
        libraries: ["places"],
    });

    /* ---------------- Theme ---------------- */
    const themeMode = usePreferencesStore((s) => s.themeMode);

    const mapOptions = React.useMemo<google.maps.MapOptions>(
        () => ({
            styles: themeMode === "dark" ? darkMapStyle : undefined,
            clickableIcons: false,
            gestureHandling: "greedy",
            mapTypeId: "terrain",
            mapTypeControl: false
        }),
        [themeMode]
    );

    /* ---------------- State ---------------- */
    const [selectedAgent, setSelectedAgent] =
        React.useState<AgentMarker | null>(null);
    const [eta, setEta] = React.useState<string | null>(null);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    /* ---------------- Refs ---------------- */
    const mapRef = React.useRef<google.maps.Map | null>(null);
    const polylineRef = React.useRef<google.maps.Polyline | null>(null);
    const requestIdRef = React.useRef(0);

    /* ---------------- Helpers ---------------- */
    const clearPolyline = React.useCallback(() => {
        if (polylineRef.current) {
            polylineRef.current.setMap(null);
            polylineRef.current = null;
        }
    }, []);

    /* ---------------- Resolve Travel Mode ---------------- */
    const resolvedTravelMode = React.useMemo(() => {
        if (!isLoaded || !window.google) return undefined;
        return window.google.maps.TravelMode[travelMode];
    }, [travelMode, isLoaded]);

    /* ---------------- Route + ETA ---------------- */
    React.useEffect(() => {
        if (
            !selectedAgent ||
            !resolvedTravelMode ||
            !mapRef.current
        ) {
            clearPolyline();
            setEta(null);
            setError(null);
            onAgentRouteChange?.({
                agent: selectedAgent,
                eta: null,
                loading: false,
                error: null,
            });
            return;
        }

        setLoading(true);
        setError(null);

        const directionsService = new window.google.maps.DirectionsService();
        const requestId = ++requestIdRef.current;

        directionsService.route(
            {
                origin: { lat: selectedAgent.lat, lng: selectedAgent.lng },
                destination: {
                    lat: ticketLocation.lat,
                    lng: ticketLocation.lng,
                },
                travelMode: resolvedTravelMode,
            },
            (result, status) => {
                if (requestId !== requestIdRef.current) return;

                setLoading(false);

                if (status !== "OK" || !result?.routes?.[0]) {
                    clearPolyline();
                    setEta(null);
                    setError("Unable to calculate route");
                    return;
                }

                const leg = result.routes[0].legs[0];
                setEta(leg.duration?.text || null);

                const path = result.routes[0].overview_path.map((p) => ({
                    lat: p.lat(),
                    lng: p.lng(),
                }));

                clearPolyline();

                const polyline = new window.google.maps.Polyline({
                    path,
                    strokeColor: "#2563eb",
                    strokeOpacity: 0.9,
                    strokeWeight: 5,
                });

                polyline.setMap(mapRef.current);
                polylineRef.current = polyline;
            }
        );
    }, [
        selectedAgent,
        resolvedTravelMode,
        ticketLocation,
        clearPolyline,
        onAgentRouteChange,
    ]);

    /* ---------------- Emit state to parent ---------------- */
    React.useEffect(() => {
        onAgentRouteChange?.({
            agent: selectedAgent,
            eta,
            loading,
            error,
        });
    }, [selectedAgent, eta, loading, error, onAgentRouteChange]);

    if (!isLoaded) {
        return <div className="text-xs text-muted-foreground">Loading map…</div>;
    }

    return (
        <div className="rounded-xl overflow-hidden border">
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={ticketLocation}
                zoom={13}
                options={mapOptions}
                onLoad={(map) => (mapRef.current = map)}
            >
                {/* Ticket Marker */}
                <Marker
                    position={ticketLocation}
                    icon={{
                        url: TicketMarker.src,
                        scaledSize: new window.google.maps.Size(40, 40),
                    }}
                />

                {/* Agent Markers */}
                {agents.map((agent) => (
                    <Marker
                        key={agent.agent_id}
                        position={{ lat: agent.lat, lng: agent.lng }}
                        icon={{
                            url: AgentMarker.src,
                            scaledSize: new window.google.maps.Size(32, 32),
                        }}
                        onClick={() => {
                            setSelectedAgent(agent);
                            setEta(null);
                            setError(null);
                        }}
                    />
                ))}
            </GoogleMap>
        </div>
    );
};

export default TicketAgentsMap;
