import * as React from "react";
import {
    GoogleMap,
    Marker,
    useJsApiLoader,
} from "@react-google-maps/api";

import TicketMarker from "../../assets/ticket.svg";
import AgentMarker from "../../assets/field-agent.svg";

import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { darkMapStyle, TravelModeType } from "../../lib/ticket-details-utils";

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
    selectedRouteIndex?: number;
    onAgentRouteChange?: (data: {
        agent: AgentMarker | null;
        eta: string | null;
        loading: boolean;
        error: string | null;
        summary?: string;
        arrivalTime?: string;
        departureTime?: string;
        allRoutes?: Array<{
            index: number;
            summary: string;
            eta: string;
            etaValue: number;
        }>;
    }) => void;
}


const TicketAgentsMap: React.FC<TicketAgentsMapProps> = ({
    ticketLocation,
    agents,
    travelMode,
    selectedRouteIndex,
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
            mapTypeControl: false,
        }),
        [themeMode]
    );

    /* ---------------- State ---------------- */
    const [selectedAgent, setSelectedAgent] =
        React.useState<AgentMarker | null>(null);

    const [routesResult, setRoutesResult] =
        React.useState<google.maps.DirectionsRoute[]>([]);

    //   const [selectedRouteIndex, setSelectedRouteIndex] = React.useState(0);
    const [eta, setEta] = React.useState<string | null>(null);
    const [summary, setSummary] = React.useState<string>("");
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const effectiveRouteIndex = selectedRouteIndex ?? 0;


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

    /* ---------------- Fetch Routes ---------------- */
    React.useEffect(() => {
        if (!selectedAgent || !resolvedTravelMode || !mapRef.current) {
            clearPolyline();
            setRoutesResult([]);
            setEta(null);
            setSummary("");
            setError(null);
            return;
        }

        setLoading(true);
        setError(null);

        const directionsService = new window.google.maps.DirectionsService();
        const requestId = ++requestIdRef.current;

        directionsService.route(
            {
                origin: { lat: selectedAgent.lat, lng: selectedAgent.lng },
                destination: ticketLocation,
                travelMode: resolvedTravelMode,
                provideRouteAlternatives: true,
                drivingOptions:
                    resolvedTravelMode === window.google.maps.TravelMode.DRIVING
                        ? {
                            departureTime: new Date(),
                            trafficModel:
                                window.google.maps.TrafficModel.BEST_GUESS,
                        }
                        : undefined,
            },
            (result, status) => {
                if (requestId !== requestIdRef.current) return;

                setLoading(false);

                if (status !== "OK" || !result?.routes?.length) {
                    clearPolyline();
                    setError("Unable to calculate route");
                    return;
                }

                setRoutesResult(result.routes);
            }
        );
    }, [selectedAgent, resolvedTravelMode, ticketLocation, clearPolyline]);

    /* ---------------- Draw Selected Route ---------------- */
    React.useEffect(() => {
        // if (!routesResult[selectedRouteIndex] || !mapRef.current) return;
        if (!routesResult[effectiveRouteIndex] || !mapRef.current) return;
        const route = routesResult[effectiveRouteIndex];
        const leg = route.legs[0];

        setEta(leg.duration_in_traffic?.text || leg.duration?.text || null);
        setSummary(route.summary || "");

        clearPolyline();

        const path = route.overview_path.map((p) => ({
            lat: p.lat(),
            lng: p.lng(),
        }));

        const polyline = new window.google.maps.Polyline({
            path,
            strokeColor: "#2563eb",
            strokeOpacity: 0.9,
            strokeWeight: 5,
        });

        polyline.setMap(mapRef.current);
        polylineRef.current = polyline;

        onAgentRouteChange?.({
            agent: selectedAgent,
            eta: leg.duration_in_traffic?.text || leg.duration?.text || null,
            loading,
            error,
            summary: route.summary,
            arrivalTime: leg.arrival_time?.text,
            departureTime: leg.departure_time?.text,
            allRoutes: routesResult.map((r, idx) => {
                const l = r.legs[0];
                return {
                    index: idx,
                    summary: r.summary || "",
                    eta: l.duration_in_traffic?.text || l.duration?.text || "",
                    etaValue: l.duration_in_traffic?.value || l.duration?.value || 0,
                };
            }),
        });

    }, [routesResult, effectiveRouteIndex]);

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
                            onAgentRouteChange?.({
                                agent,
                                eta: null,
                                loading: true,
                                error: null,
                                summary: "",
                                arrivalTime: undefined,
                                departureTime: undefined,
                                allRoutes: [],
                            });
                        }}

                    />
                ))}
            </GoogleMap>
        </div>
    );
};

export default TicketAgentsMap;
