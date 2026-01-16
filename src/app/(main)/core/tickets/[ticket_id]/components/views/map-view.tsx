"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, useLoadScript, Marker, InfoWindow, InfoBox, OverlayView } from "@react-google-maps/api";
import { frListLocation } from "../../services";
import type { frListRequest, frListDataApiResponse, frListDataResponse, TicketDetails } from '../../types/ticket-details';
import { authUtils } from "@/lib/auth-utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { darkMapStyle } from "../../lib/ticket-details-utils";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
const containerStyle = { width: "100%", height: "700px" };

type Mode = "base" | "current" | "both";


export default function MapView({

  homeLocation,
  ticketId,
  ticket,
}: {
  homeLocation: {
    latitude: string | number;
    longitude: string | number;
    location_name?: string;
  };
  ticketId?: number;
  ticket?: TicketDetails | null;
}) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const themeMode = usePreferencesStore((s) => s.themeMode);
  const [mode, setMode] = useState<Mode>("base"); // default = home/base
  const [radius, setRadius] = useState(25); // Visual state
  const [appliedRadius, setAppliedRadius] = useState(25); // Applied state
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapRef = useRef<google.maps.Map | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<any | null>(null);

  const homeLat = Number(homeLocation.latitude);
  const homeLng = Number(homeLocation.longitude);

  const center = useMemo(() => ({ lat: homeLat, lng: homeLng }), [homeLat, homeLng]);

  const mapOptions = useMemo(() => ({
    styles: themeMode === "dark" ? darkMapStyle : undefined,
    disableDefaultUI: true,
    clickableIcons: false,
    gestureHandling: "greedy" as const,
  }), [themeMode]);

  const token = authUtils.getToken();
  if (!token) return;
  // generate a circular avatar dataURL with initials (used as marker icon)
  const generateAvatarDataUrl = useCallback((name: string, bg = "#3578f6") => {
    const initials = name
      .split(" ")
      .map((s) => s[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = `${size * 0.45}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, size / 2, size / 2 + 4);

    return canvas.toDataURL("image/png");
  }, []);

  // call API with correct payload
  const callApi = useCallback(
    async (frLocation: Mode, radiusValue: number) => {
      setLoading(true);
      setError(null);
      try {
        const payload: frListRequest = {
          scheduled_date: ticket?.location_address?.scheduled_date || new Date().toISOString().slice(0, 10), // or pass prop
          city: frLocation === "current" ? "" : ticket?.location_address?.city || "",
          ticket_id: frLocation === "current" ? ticket?.id || 0 : ticketId || 0,
          radius: radiusValue,
          latitude: homeLat,
          longitude: homeLng,
          email: ticket?.assign_dispatcher?.email || "",
          fr_location: frLocation === "base" ? "base" : frLocation === "current" ? "current" : "both",
          part_required: "",
          reported_by: ticket?.requestor_info?.id || "",
          timezone: ticket?.timezone || "Asia/Kolkata",
        };

        // use your helper
        const res: any = await frListLocation(token, payload);
        // your API returns { status: true, data: [...] }
        if (res?.status && Array.isArray(res.data)) {
          setAgents(res.data);
        } else {
          setAgents([]);
          setError("No data from server");
        }
      } catch (err: any) {
        console.error(err);
        setError(err?.message || "Failed to fetch");
      } finally {
        setLoading(false);
      }
    },
    [currentPos, homeLat, homeLng, token, ticketId]
  );

  // get browser geolocation when 'current' or 'both' is selected
  useEffect(() => {
    // ask for geolocation
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCurrentPos(c);
      },
      (err) => {
        setError("Could not get current location");
        setCurrentPos(null);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [mode]);

  // fetch when mode changes or when currentPos updates (to ensure we include current lat/lng)
  useEffect(() => {
    // Only call API if google key loaded? Not required but fine.
    callApi(mode, appliedRadius);
  }, [mode, currentPos, appliedRadius]); // eslint-disable-line react-hooks/exhaustive-deps

  // fit bounds to markers when map and agents change
  useEffect(() => {
    if (!mapRef.current) return;

    const bounds = new google.maps.LatLngBounds();

    // Always include home
    bounds.extend({ lat: homeLat, lng: homeLng });

    // Include current if needed
    if (currentPos) {
      bounds.extend(currentPos);
    }

    // Include agents
    agents.forEach((a) => {
      const lat = Number(a.current_latitude ?? a.base_latitude);
      const lng = Number(a.current_longitude ?? a.base_longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        bounds.extend({ lat, lng });
      }
    });

    // If only 1 point → manually center & zoom
    if (bounds.getNorthEast().equals(bounds.getSouthWest())) {
      mapRef.current.setCenter(bounds.getCenter());
      mapRef.current.setZoom(15); // your radius view
      return;
    }

    // Fit to markers
    mapRef.current.fitBounds(bounds, 100);
  }, [agents, mode, currentPos, homeLat, homeLng]);




  if (loadError) return <div>Error loading Google Maps: {String(loadError)}</div>;
  if (!isLoaded) return <div>Loading map...</div>;

  const getAgentIcon = (status: string, name: string) => {
    // Choose icon based on agent status
    const url =
      status === "available"
        ? "/avatars/user-check.svg"
        : "/avatars/user-x.svg";
    console.log("Agent icon URL:", url);
    return {
      url: url,
      scaledSize: new google.maps.Size(36, 36), // adjust icon size
      anchor: new google.maps.Point(18, 36),    // center bottom
    };
  };


  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-3 justify-between">
        <Select value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <SelectTrigger className="w-[200px] bg-white">
            <SelectValue placeholder="Select location mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="base">Home</SelectItem>
            <SelectItem value="current">Current</SelectItem>
            <SelectItem value="both">Both</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Label className="text-sm font-medium whitespace-nowrap">Radius:</Label>
          <Slider
            value={[radius]}
            onValueChange={(value) => setRadius(value[0])}
            min={0}
            max={1000}
            step={1}
            className="w-[200px]"
          />
          <span className="text-sm font-medium w-12">1000</span>

          <Button
            size="sm"
            variant={radius !== appliedRadius ? "default" : "outline"}
            onClick={() => setAppliedRadius(radius)}
            disabled={radius === appliedRadius}
          >
            Apply {radius !== appliedRadius && `(${radius} km)`}
          </Button>
        </div>
      </div>
      <div className="border rounded-2xl overflow-hidden">
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={13}
          options={mapOptions}
        >
          {/* Home marker */}

          <Marker
            position={{ lat: homeLat, lng: homeLng }}
            title={ticket?.location_address?.location_name ?? "Home"}
          />


          {/* Current position marker (if available and mode includes it) */}
          {currentPos && (
            <Marker
              position={currentPos}
              title="Current location"
              icon={{
                path: google.maps.SymbolPath.CIRCLE,
                fillColor: "#22c55e",
                fillOpacity: 1,
                strokeColor: "#fff",
                strokeWeight: 2,
                scale: 10,
              }}
            />
          )}

          {/* Agents */}
          {agents.map((a) => {
            const lat = a.current_latitude ?? a.base_latitude;
            const lng = a.current_longitude ?? a.base_longitude;
            const name = a.field_rep_name ?? a.name ?? "Unknown";

            // generate a dataUrl for the user icon
            const avatarUrl = generateAvatarDataUrl(name, a.status === "available" ? "#22c55e" : "#FF0000");
            return (
              <Marker
                key={a.agent_id}
                position={{ lat: Number(lat), lng: Number(lng) }}
                title={name}
                icon={{
                  url: avatarUrl,
                  scaledSize: new google.maps.Size(40, 40),
                }}
                onClick={() => setSelectedAgent(a)}
              />

            );
          })}
          {selectedAgent && (
            <OverlayView
              position={{
                lat: Number(
                  selectedAgent.current_latitude ?? selectedAgent.base_latitude
                ),
                lng: Number(
                  selectedAgent.current_longitude ?? selectedAgent.base_longitude
                ),
              }}
              mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
            >
              <div className="relative w-56 rounded-lg bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-700 px-3 py-2.5">

                {/* Close */}
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="absolute top-1.5 right-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>

                {/* Header */}
                {/* Header */}
                <div className="flex items-center gap-2">
                  <img
                    src={generateAvatarDataUrl(
                      selectedAgent.field_rep_name,
                      selectedAgent.group_colour
                    )}
                    className="w-10 h-10 rounded-full border"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-tight truncate">
                      {selectedAgent.field_rep_name}
                    </p>

                    {/* ID + Status row */}
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <span>ID: {selectedAgent.agent_id}</span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-1.5 text-xs font-medium ${selectedAgent.status === "available"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-700"
                          }`}
                      >
                        <span className="h-1 w-1 rounded-full bg-current" />
                        {selectedAgent.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action */}
                <div className="mt-2 flex justify-end">
                  <button
                    className="text-xs font-medium px-2.5 py-1 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => alert("Assign")}
                  >
                    Assign
                  </button>
                </div>
              </div>
            </OverlayView>

          )}
        </GoogleMap>
      </div>
    </div>
  );
}
