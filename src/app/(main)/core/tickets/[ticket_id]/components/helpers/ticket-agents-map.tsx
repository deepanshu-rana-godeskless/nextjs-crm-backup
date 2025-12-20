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
import {fetchRoute,parseRouteDuration,decodePolyline} from "../../services";
import type { Route, RouteTravelMode } from "../../types/ticket-details";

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
    /** Departure time for route calculation (uses current time if not provided) */
    departureTime?: Date;
    onAgentRouteChange?: (data: {
        agent: AgentMarker | null;
        eta: string | null;
        loading: boolean;
        error: string | null;
        summary?: string;
        distance?: string;
        distanceMeters?: number;
        etaSeconds?: number;
        estimatedArrivalTime?: string;
        hasTraffic?: boolean;
        // Transit-specific fields
        transitFare?: string;
        transitCurrency?: string;
        allRoutes?: Array<{
            index: number;
            summary: string;
            eta: string;
            etaValue: number;
            distance: string;
            distanceMeters: number;
            // Transit fare for each route
            fare?: string;
            currency?: string;
        }>;
    }) => void;
}

// Map TravelModeType to Routes API TravelMode
const mapTravelMode = (mode: TravelModeType): RouteTravelMode => {
    const modeMap: Record<TravelModeType, RouteTravelMode> = {
        DRIVING: 'DRIVE',
        WALKING: 'WALK',
        TWO_WHEELER: 'TWO_WHEELER',
        TRANSIT: 'TRANSIT',
    };
    return modeMap[mode] || 'DRIVE';
};

const TicketAgentsMap: React.FC<TicketAgentsMapProps> = ({
    ticketLocation,
    agents,
    travelMode,
    selectedRouteIndex,
    departureTime,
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

    const [routesResult, setRoutesResult] = React.useState<Route[]>([]);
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

    /* ---------------- Fetch Routes using Routes API ---------------- */
    React.useEffect(() => {
        if (!selectedAgent || !isLoaded || !mapRef.current) {
            clearPolyline();
            setRoutesResult([]);
            setEta(null);
            setSummary("");
            setError(null);
            return;
        }

        const fetchRoutes = async () => {
            setLoading(true);
            setError(null);

            const requestId = ++requestIdRef.current;

            // Determine routing configuration based on travel mode:
            // - DRIVING & TWO_WHEELER: Traffic-aware with departure time
            // - TRANSIT: Uses transit schedules, needs departure time but no routingPreference
            // - WALKING: Static duration only (walking speed is constant)
            const supportsTraffic = travelMode === 'DRIVING' || travelMode === 'TWO_WHEELER';
            const isTransit = travelMode === 'TRANSIT';
            const isWalking = travelMode === 'WALKING';

            // Determine routingPreference (not applicable for TRANSIT/WALKING)
            let routingPref: 'TRAFFIC_AWARE_OPTIMAL' | 'TRAFFIC_UNAWARE' | undefined;
            if (supportsTraffic) {
                routingPref = 'TRAFFIC_AWARE_OPTIMAL';
            } else if (isWalking) {
                routingPref = undefined; // Walking doesn't need routing preference
            } else {
                routingPref = undefined; // TRANSIT uses schedules, not traffic
            }

            // Determine if we should send departure time
            // - DRIVING/TWO_WHEELER: Yes (for traffic predictions)
            // - TRANSIT: Yes (for accurate schedule-based routing)
            // - WALKING: No (walking time is constant)
            const shouldSendDepartureTime = !isWalking;

            try {
                const response = await fetchRoute({
                    origin: { lat: selectedAgent.lat, lng: selectedAgent.lng },
                    destination: { lat: ticketLocation.lat, lng: ticketLocation.lng },
                    travelMode: mapTravelMode(travelMode),
                    routingPreference: routingPref,
                    computeAlternativeRoutes: true,
                    departureTime: shouldSendDepartureTime ? (departureTime || new Date()) : undefined,
                });

                // Check if this request is still current
                if (requestId !== requestIdRef.current) return;

                if (!response.routes?.length) {
                    clearPolyline();
                    // Provide more helpful error message for unsupported travel modes
                    const modeNames: Record<string, string> = {
                        DRIVING: 'Driving',
                        WALKING: 'Walking', 
                        TWO_WHEELER: 'Two Wheeler',
                        TRANSIT: 'Transit',
                    };
                    const modeName = modeNames[travelMode] || travelMode;
                    setError(`${modeName} route not available in this region`);
                    setLoading(false);
                    
                    // Notify parent about the error
                    onAgentRouteChange?.({
                        agent: selectedAgent,
                        eta: null,
                        loading: false,
                        error: `${modeName} route not available in this region`,
                        summary: "",
                        allRoutes: [],
                    });
                    return;
                }

                setRoutesResult(response.routes);
                setLoading(false);
            } catch (err) {
                if (requestId !== requestIdRef.current) return;
                
                clearPolyline();
                setError(err instanceof Error ? err.message : "Unable to calculate route");
                setLoading(false);
            }
        };

        fetchRoutes();
    }, [selectedAgent, travelMode, ticketLocation, clearPolyline, isLoaded, departureTime]);

    /* ---------------- Draw Selected Route ---------------- */
    React.useEffect(() => {
        if (!routesResult[effectiveRouteIndex] || !mapRef.current || !isLoaded) return;
        
        const route = routesResult[effectiveRouteIndex];
        const duration = parseRouteDuration(route.duration);

        setEta(duration.text);
        setSummary(route.description || "");

        clearPolyline();

        // Decode the polyline and draw it
        const path = decodePolyline(route.polyline.encodedPolyline);

        const polyline = new window.google.maps.Polyline({
            path,
            strokeColor: "#2563eb",
            strokeOpacity: 0.9,
            strokeWeight: 5,
        });

        polyline.setMap(mapRef.current);
        polylineRef.current = polyline;

        // Notify parent of route change
        const distanceKm = (route.distanceMeters / 1000).toFixed(1);
        // Calculate arrival based on departure time (if provided) or current time
        const baseTime = departureTime ? departureTime.getTime() : Date.now();
        const estimatedArrival = new Date(baseTime + duration.value * 1000);
        const arrivalTimeStr = estimatedArrival.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
        
        // Check if there's traffic (duration differs from staticDuration)
        const staticDuration = parseRouteDuration(route.staticDuration || route.duration);
        const hasTraffic = duration.value > staticDuration.value;

        // Extract transit fare if available (for TRANSIT mode)
        const transitFare = route.travelAdvisory?.transitFare;
        const fareAmount = transitFare?.units;
        const fareCurrency = transitFare?.currencyCode;

        onAgentRouteChange?.({
            agent: selectedAgent,
            eta: duration.text,
            loading,
            error,
            summary: route.description,
            distance: `${distanceKm} km`,
            distanceMeters: route.distanceMeters,
            etaSeconds: duration.value,
            estimatedArrivalTime: arrivalTimeStr,
            hasTraffic,
            transitFare: fareAmount,
            transitCurrency: fareCurrency,
            allRoutes: routesResult.map((r, idx) => {
                const dur = parseRouteDuration(r.duration);
                const distKm = (r.distanceMeters / 1000).toFixed(1);
                // Extract fare for each route
                const routeFare = r.travelAdvisory?.transitFare;
                return {
                    index: idx,
                    summary: r.description || "",
                    eta: dur.text,
                    etaValue: dur.value,
                    distance: `${distKm} km`,
                    distanceMeters: r.distanceMeters,
                    fare: routeFare?.units,
                    currency: routeFare?.currencyCode,
                };
            }),
        });

    }, [routesResult, effectiveRouteIndex, isLoaded, clearPolyline, selectedAgent, loading, error, onAgentRouteChange, departureTime]);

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
                onLoad={(map) => { mapRef.current = map; }}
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
                                distance: undefined,
                                estimatedArrivalTime: undefined,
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
