"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";
import { frListLocation } from "../../services"; // <- adjust path to your helper
import type { frListRequest, frListDataResponse, TicketDetails } from '../../types/ticket-details';
import { authUtils } from "@/lib/auth-utils";
const containerStyle = { width: "100%", height: "600px" };

type Mode = "base" | "current" | "both";

export default function MapWithToggle({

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
  console.log("MapWithToggle homeLocation:", ticket);
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const [mode, setMode] = useState<Mode>("base"); // default = home/base
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapRef = useRef<google.maps.Map | null>(null);

  const homeLat = Number(homeLocation.latitude);
  const homeLng = Number(homeLocation.longitude);

  const center = useMemo(() => ({ lat: homeLat, lng: homeLng }), [homeLat, homeLng]);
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
    async (frLocation: Mode) => {
      setLoading(true);
      setError(null);
      console.log("Calling API with mode:", `${ticket?.id}, ${ticketId}`);
      try {
        const payload: frListRequest = {
          scheduled_date: ticket?.location_address?.scheduled_date || new Date().toISOString().slice(0, 10), // or pass prop
          city:  frLocation === "current" ? "" : ticket?.location_address?.city || "",
          ticket_id: frLocation === "current" ? ticket?.id || 0 : ticketId || 0  ,
          radius: 5000,
          latitude: frLocation === "current" && currentPos ? currentPos.lat : homeLat,
          longitude: frLocation === "current" && currentPos ? currentPos.lng : homeLng,
          email: ticket?.assign_dispatcher?.email || "",
          fr_location: frLocation === "base" ? "base" : frLocation === "current" ? "current" : "both",
          part_required: "",
          reported_by: ticket?.requestor_info?.id || "",
          timezone: ticket?.timezone || "Asia/Kolkata",
        };

        // use your helper
        const res: any = await frListLocation(token, payload);
        console.log("frListLocation response:", res);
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
    if (mode === "current" || mode === "both") {
      // ask for geolocation
      if (!navigator.geolocation) {
        setError("Geolocation not supported");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          console.log("geo current pos:", c);
          setCurrentPos(c);
        },
        (err) => {
          console.error("geo error", err);
          setError("Could not get current location");
          setCurrentPos(null);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  }, [mode]);

  // fetch when mode changes or when currentPos updates (to ensure we include current lat/lng)
  useEffect(() => {
    // Only call API if google key loaded? Not required but fine.
    callApi(mode);
  }, [mode, currentPos]); // eslint-disable-line react-hooks/exhaustive-deps

  // fit bounds to markers when map and agents change
  useEffect(() => {
    if (!mapRef.current || agents.length === 0) return;
    const bounds = new google.maps.LatLngBounds();

    // include home and current position depending on mode
    if (mode === "base" || mode === "both") bounds.extend(new google.maps.LatLng(homeLat, homeLng));
    if ((mode === "current" || mode === "both") && currentPos) bounds.extend(new google.maps.LatLng(currentPos.lat, currentPos.lng));

    // include all agent positions (use current_lat/current_long if present, otherwise base_lat/base_long)
    agents.forEach((a: any) => {
      const lat = a.current_latitude ?? a.base_latitude;
      const lng = a.current_longitude ?? a.base_longitude;
      if (lat && lng) bounds.extend(new google.maps.LatLng(Number(lat), Number(lng)));
    });

    mapRef.current.fitBounds(bounds, 80);
  }, [agents, mapRef.current, mode, currentPos]);

  if (loadError) return <div>Error loading Google Maps: {String(loadError)}</div>;
  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-3">
        <div className="btn-group">
          <button
            className={`px-4 py-2 rounded ${mode === "base" ? "bg-sky-600 text-white" : "bg-gray-100"}`}
            onClick={() => setMode("base")}
          >
            Home
          </button>
          <button
            className={`px-4 py-2 rounded ${mode === "current" ? "bg-sky-600 text-white" : "bg-gray-100"}`}
            onClick={() => setMode("current")}
          >
            Current
          </button>
          <button
            className={`px-4 py-2 rounded ${mode === "both" ? "bg-sky-600 text-white" : "bg-gray-100"}`}
            onClick={() => setMode("both")}
          >
            Both
          </button>
        </div>

        <div className="ml-auto text-sm">
          {loading ? "Loading users..." : error ? <span className="text-red-600">{error}</span> : `${agents.length} users`}
        </div>
      </div>

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={13}
      // onLoad={(map) => (mapRef.current = map)}
      >
        {/* Home marker */}

        <Marker position={{ lat: homeLat, lng: homeLng }} title={ticket?.location_address?.location_name ?? "Home"}
        />

        {/* Current position marker (if available and mode includes it) */}
        {(mode === "current" || mode === "both") && currentPos && (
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
          const avatarUrl = typeof window !== "undefined" ? generateAvatarDataUrl(name, a.group_colour || "#4b5563") : "";

          return (
            <Marker
              key={a.agent_id ?? a.user_id}
              position={{ lat: Number(lat), lng: Number(lng) }}
              title={name}
              icon={{
                url: avatarUrl,
                scaledSize: new google.maps.Size(40, 40),
              }}
            // optional: add click handlers, info windows etc.
            />
          );
        })}
      </GoogleMap>
    </div>
  );
}
