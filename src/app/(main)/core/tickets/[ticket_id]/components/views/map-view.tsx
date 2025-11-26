"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, useLoadScript, Marker, InfoWindow, InfoBox } from "@react-google-maps/api";
import { frListLocation } from "../../services"; // <- adjust path to your helper
import type { frListRequest, frListDataResponse, TicketDetails } from '../../types/ticket-details';
import { authUtils } from "@/lib/auth-utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
const containerStyle = { width: "100%", height: "600px" };

type Mode = "base" | "current" | "both";
const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
  {
    featureType: "administrative.country",
    elementType: "geometry.stroke",
    stylers: [{ color: "#4b6878" }],
  },
  {
    featureType: "administrative.land_parcel",
    elementType: "labels.text.fill",
    stylers: [{ color: "#64779e" }],
  },
  {
    featureType: "administrative.province",
    elementType: "geometry.stroke",
    stylers: [{ color: "#4b6878" }],
  },
  {
    featureType: "landscape.man_made",
    elementType: "geometry.stroke",
    stylers: [{ color: "#334e87" }],
  },
  {
    featureType: "landscape.natural",
    elementType: "geometry",
    stylers: [{ color: "#023e58" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#283d6a" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6f9ba5" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1d2c4d" }],
  },
  {
    featureType: "poi.business",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#304a7d" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#98a5be" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1d2c4d" }],
  },
  {
    featureType: "transit",
    elementType: "labels.text.fill",
    stylers: [{ color: "#98a5be" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0e1626" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#4e6d70" }],
  },
];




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
  console.log("homeLocation homeLocation:", homeLocation);
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const [mode, setMode] = useState<Mode>("base"); // default = home/base
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapRef = useRef<google.maps.Map | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<any | null>(null);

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
          city: frLocation === "current" ? "" : ticket?.location_address?.city || "",
          ticket_id: frLocation === "current" ? ticket?.id || 0 : ticketId || 0,
          radius: 25,
          latitude: currentPos ? currentPos.lat : homeLat,
          longitude: currentPos ? currentPos.lng : homeLng,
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
    // if (mode === "current" || mode === "both") {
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
        setError("Could not get current location");
        setCurrentPos(null);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
    // }
  }, [mode]);

  // fetch when mode changes or when currentPos updates (to ensure we include current lat/lng)
  useEffect(() => {
    // Only call API if google key loaded? Not required but fine.
    callApi(mode);
  }, [mode, currentPos]); // eslint-disable-line react-hooks/exhaustive-deps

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
    //  const avatarUrl =typeof window !== "undefined" ? generateAvatarDataUrl(name, status || "#4b5563") : "";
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
      <div className="flex items-center gap-3 mb-3">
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
      </div>

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={13}
        // onLoad={(map) => {
        //   mapRef.current = map;
        // }}
        options={{
          styles: darkMapStyle,
          disableDefaultUI: true,
          clickableIcons: false, // disables POI clicks
          gestureHandling: "greedy", // allow drag/zoom but ignore POI taps
        }}
      >
        {/* Home marker */}

        {/* <Marker position={{ lat: homeLat, lng: homeLng }} title={ticket?.location_address?.location_name ?? "Home"}
        /> */}
        <Marker
          position={{ lat: homeLat, lng: homeLng }}
          title={ticket?.location_address?.location_name ?? "Home"}
        // icon={{
        //   url: "/icons/home-pin.png",
        //   scaledSize: new google.maps.Size(42, 42),
        //   anchor: new google.maps.Point(21, 42)
        // }}
        />


        {/* Current position marker (if available and mode includes it) */}
        {/* {(mode === "current" || mode === "both") && currentToShow && ( */}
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

        {/* Agents */}
        {agents.map((a) => {
          const lat = a.current_latitude ?? a.base_latitude;
          const lng = a.current_longitude ?? a.base_longitude;
          const name = a.field_rep_name ?? a.name ?? "Unknown";

          // generate a dataUrl for the user icon
          const avatarUrl = generateAvatarDataUrl(name, a.status === "available" ? "#22c55e" : "#FF0000");
          console.log("Agent avatar URL:", a.field_rep_name, a.base_longitude, a.status);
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
          <InfoBox
            position={{
              lat: Number(selectedAgent.current_latitude ?? selectedAgent.base_latitude),
              lng: Number(selectedAgent.current_longitude ?? selectedAgent.base_longitude),
            }}
            options={{
              closeBoxURL: "",
              enableEventPropagation: true,
              boxStyle: {
                border: "none",
                background: "transparent",
              },
            }}
          >
            <div className="rounded-xl shadow-xl bg-white dark:bg-gray-900 p-4 w-64 border border-gray-200 dark:border-gray-700">

              {/* Header */}
              <div className="flex items-center gap-3">
                <img
                  src={generateAvatarDataUrl(selectedAgent.field_rep_name, selectedAgent.group_colour)}
                  className="w-12 h-12 rounded-full border border-gray-300"
                />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {selectedAgent.field_rep_name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    ID: {selectedAgent.agent_id}
                  </p>
                </div>
                {/* Status */}
                <div className="mt-3">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${selectedAgent.status === "available"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-200 text-gray-700"
                      }`}
                  >
                    {selectedAgent.status.toUpperCase()}
                  </span>
                </div>
              </div>



              {/* Buttons */}
              <div className="mt-4 flex gap-2 justify-center">
                <button
                  className="px-3 py-1 rounded bg-blue-200 dark:bg-blue-700 text-sm hover:bg-blue-300 dark:hover:bg-blue-600"
                  onClick={() => alert("Assign clicked")}
                >
                  Assign
                </button>

                {/* <button
                  className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-sm hover:bg-gray-300 dark:hover:bg-gray-600"
                  onClick={() => alert("View details clicked")}
                >
                  Details
                </button>

                <button
                  className="px-3 py-1 rounded bg-green-600 text-white text-sm hover:bg-green-700"
                  onClick={() => alert("Call clicked")}
                >
                  Call
                </button> */}
              </div>

              {/* Close */}
              <button
                onClick={() => setSelectedAgent(null)}
                className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
              >
                ✕
              </button>
            </div>
          </InfoBox>
        )}
      </GoogleMap>
    </div>
  );
}
