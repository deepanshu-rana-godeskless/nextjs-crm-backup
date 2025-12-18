import * as React from "react";
import {
  GoogleMap,
  Marker,
  useJsApiLoader,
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
  status?: string;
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

  /* ---------------- Theme ---------------- */
  const themeMode = usePreferencesStore((s) => s.themeMode);

  const mapOptions = React.useMemo<google.maps.MapOptions>(
    () => ({
      styles: themeMode === "dark" ? darkMapStyle : undefined,
      clickableIcons: false,
      gestureHandling: "greedy",
      mapTypeId: "terrain",
      mapTypeControl: true,
      mapTypeControlOptions: {
        style: "dropdown_menu",
        position: "top_left",
      },
    }),
    [themeMode]
  );

  /* ---------------- State ---------------- */
  const [selectedAgent, setSelectedAgent] =
    React.useState<AgentMarker | null>(null);
  const [showInfoWindow, setShowInfoWindow] = React.useState(false);
  const [eta, setEta] = React.useState<string | null>(null);
  const [directionsError, setDirectionsError] =
    React.useState<string | null>(null);
  const [loadingRoute, setLoadingRoute] = React.useState(false);

  /* ---------------- Refs ---------------- */
  const mapRef = React.useRef<google.maps.Map | null>(null);
  const routePolylineRef = React.useRef<google.maps.Polyline | null>(null);
  const directionsRequestIdRef = React.useRef(0);

  /* ---------------- Helpers ---------------- */
  const clearRoutePolyline = React.useCallback(() => {
    if (routePolylineRef.current) {
      routePolylineRef.current.setMap(null);
      routePolylineRef.current = null;
    }
  }, []);

  /* ---------------- Route + ETA ---------------- */
  React.useEffect(() => {
    if (!selectedAgent || !isLoaded || !mapRef.current) {
      clearRoutePolyline();
      setEta(null);
      setDirectionsError(null);
      return;
    }

    setLoadingRoute(true);
    const directionsService = new window.google.maps.DirectionsService();
    const requestId = ++directionsRequestIdRef.current;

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
        if (requestId !== directionsRequestIdRef.current) return;

        setLoadingRoute(false);

        if (status !== "OK" || !result?.routes?.[0]) {
          clearRoutePolyline();
          setEta(null);
          setDirectionsError("Could not fetch route.");
          return;
        }

        const leg = result.routes[0].legs[0];
        setEta(leg.duration?.text || null);
        setDirectionsError(null);

        const path = result.routes[0].overview_path.map((p) => ({
          lat: p.lat(),
          lng: p.lng(),
        }));

        // Remove old route completely
        clearRoutePolyline();

        // Draw fresh route
        const polyline = new window.google.maps.Polyline({
          path,
          strokeColor: "#4285F4",
          strokeOpacity: 0.9,
          strokeWeight: 5,
          zIndex: 2,
        });

        polyline.setMap(mapRef.current);
        routePolylineRef.current = polyline;

        mapRef.current.panTo(path[Math.floor(path.length / 2)]);
      }
    );
  }, [
    selectedAgent,
    ticketLocation,
    isLoaded,
    clearRoutePolyline,
  ]);

  /* ---------------- Cleanup on unmount ---------------- */
  React.useEffect(() => {
    return () => clearRoutePolyline();
  }, [clearRoutePolyline]);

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
        {/* Ticket Marker */}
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

        {/* Agent Markers */}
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
            onClick={() => {
              setSelectedAgent(agent);
              setShowInfoWindow(true);
              setEta(null);
              setDirectionsError(null);
            }}
          />
        ))}

        {/* InfoWindow (decoupled from route) */}
        {selectedAgent && showInfoWindow && (
          <InfoWindow
            position={{
              lat: selectedAgent.lat,
              lng: selectedAgent.lng,
            }}
            onCloseClick={() => {
              setShowInfoWindow(false);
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
