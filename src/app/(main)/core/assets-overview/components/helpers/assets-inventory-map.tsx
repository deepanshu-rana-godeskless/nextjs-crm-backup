"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { darkMapStyle } from "@/app/(main)/core/tickets/[ticket_id]/lib/ticket-details-utils";
import { MapPin, Box, Clock, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

// ──────────── Types ────────────

type AssetHealth = "healthy" | "warning" | "critical";

interface CustomerLocation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  health: AssetHealth;
  totalAssets: number;
  lastActivity: string;
  /** Thumbnail image path — place images in /public/assets/locations/ */
  image?: string;
  // Health-specific fields
  faultyAssets?: number;
  inRepair?: number;
  inMaintenance?: number;
  noCheckInDays?: number;
  activeAssets?: number;
}

// ──────────── Demo Data ────────────

const DEMO_LOCATIONS: CustomerLocation[] = [
  {
    id: "loc-1",
    name: "Acme Corp HQ",
    address: "1234 E Purwokerto South East, 2374",
    lat: 28.6139,
    lng: 77.209,
    health: "healthy",
    totalAssets: 24,
    activeAssets: 24,
    lastActivity: "2h ago",
    image: "/fieldlink/assets/locations/acme.png",
  },
  {
    id: "loc-2",
    name: "Miner Green House",
    address: "456 Industrial Blvd, Sector 18",
    lat: 28.6239,
    lng: 77.219,
    health: "warning",
    totalAssets: 18,
    activeAssets: 15,
    inMaintenance: 3,
    noCheckInDays: 62,
    lastActivity: "6h ago",
    image: "/fieldlink/assets/locations/miner.png",
  },
  {
    id: "loc-3",
    name: "TATA Ace Truck",
    address: "789 Innovation Park, Block C",
    lat: 28.6339,
    lng: 77.199,
    health: "critical",
    totalAssets: 12,
    activeAssets: 3,
    faultyAssets: 9,
    inRepair: 2,
    lastActivity: "3d ago",
    image: "/fieldlink/assets/locations/techvista.png",
  },
  {
    id: "loc-4",
    name: "GreenField Warehouse",
    address: "321 Logistics Ave, Zone 4",
    lat: 28.6039,
    lng: 77.225,
    health: "healthy",
    totalAssets: 31,
    activeAssets: 31,
    lastActivity: "1h ago",
    image: "/fieldlink/assets/locations/greenfield.png",
  },
];

// ──────────── Pin Colors ────────────

const PIN_COLORS: Record<AssetHealth, string> = {
  healthy: "#22c55e",
  warning: "#f59e0b",
  critical: "#ef4444",
};

// ──────────── Map Config ────────────

const containerStyle = {
  width: "100%",
  height: "100%",
};

const defaultCenter = {
  lat: 28.6189,
  lng: 77.212,
};

// ──────────── Pin SVG Generator ────────────

function getPinIcon(health: AssetHealth): string {
  const color = PIN_COLORS[health];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="${color}"/>
    <circle cx="14" cy="14" r="6" fill="white"/>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// ──────────── Health Signal Text ────────────

function getHealthSignal(location: CustomerLocation): { dot: string; text: string } {
  switch (location.health) {
    case "critical":
      return {
        dot: "🔴",
        text: `${location.faultyAssets ?? 0} faulty · ${location.inRepair ?? 0} in repair`,
      };
    case "warning":
      return {
        dot: "🟡",
        text: `${location.inMaintenance ?? 0} in maintenance${location.noCheckInDays ? ` · No check-in ${location.noCheckInDays} days` : ""}`,
      };
    case "healthy":
      return {
        dot: "🟢",
        text: `All ${location.activeAssets ?? location.totalAssets} assets active`,
      };
  }
}

// ──────────── Location Preview Overlay ────────────

function LocationPreview({
  location,
  onViewDetail,
}: {
  location: CustomerLocation;
  onViewDetail?: (customerId: string) => void;
}) {
  const healthSignal = getHealthSignal(location);

  return (
    <div
      className="absolute bottom-3 left-3 right-3 z-10 animate-in fade-in slide-in-from-bottom-2 duration-200"
      style={{ pointerEvents: "auto" }}
    >
      <button
        type="button"
        onClick={() => onViewDetail?.(location.id)}
        className="w-full flex items-center gap-3 bg-background rounded-xl shadow-lg p-3 text-left hover:shadow-xl transition-shadow cursor-pointer border"
      >
        {/* Thumbnail */}
        <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-white dark:bg-zinc-800 relative">
          {location.image ? (
            <Image
              src={location.image}
              alt={location.name}
              width={64}
              height={64}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <MapPin className="w-6 h-6" />
            </div>
          )}
        </div>

        {/* Info — 3 lines */}
        <div className="flex-1 min-w-0">
          {/* Line 1: Name + Address */}
          <p className="text-sm font-semibold truncate">{location.name}</p>
          <p className="text-[11px] text-muted-foreground truncate">
            {location.address}
          </p>

          {/* Line 2: Health signal */}
          <p className="text-[11px] mt-1">
            <span>{healthSignal.dot}</span>{" "}
            <span className="text-muted-foreground">{healthSignal.text}</span>
          </p>

          {/* Line 3: Quick stats */}
          <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Box className="w-3 h-3" />
              {location.totalAssets}
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Last active {location.lastActivity}
            </span>
          </div>
        </div>

        {/* Chevron */}
        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      </button>
    </div>
  );
}

// ──────────── Main Component ────────────

interface AssetsInventoryMapProps {
  locations?: CustomerLocation[];
  onViewDetail?: (customerId: string) => void;
}

export function AssetsInventoryMap({
  locations = DEMO_LOCATIONS,
  onViewDetail,
}: AssetsInventoryMapProps) {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: ["places"],
  });

  const themeMode = usePreferencesStore((s) => s.themeMode);

  const mapOptions = React.useMemo<google.maps.MapOptions>(
    () => ({
      styles: themeMode === "dark" ? darkMapStyle : undefined,
      clickableIcons: false,
      gestureHandling: "greedy",
      mapTypeId: "terrain",
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: false,
    }),
    [themeMode]
  );

  const [selectedLocation, setSelectedLocation] =
    React.useState<CustomerLocation | null>(null);
  const mapRef = React.useRef<google.maps.Map | null>(null);

  const handleMarkerClick = React.useCallback((location: CustomerLocation) => {
    setSelectedLocation(location);
    if (mapRef.current) {
      mapRef.current.panTo({ lat: location.lat, lng: location.lng });
    }
  }, []);

  if (!isLoaded) {
    return (
      <Card className="flex items-center justify-center h-full min-h-[160px] text-muted-foreground text-xs">
        Loading map…
      </Card>
    );
  }

  return (
    <Card className="h-full py-0 min-h-[160px] overflow-hidden relative rounded-xl">
      {/* Locations badge overlay */}
      <div className="absolute top-4 left-2 z-10">
        <Badge
          variant="outline"
          className="bg-background/90 backdrop-blur-sm text-xs gap-1"
        >
          <MapPin className="w-3 h-3" />
          Inventory Map View
        </Badge>
      </div>

      {/* Google Map filling entire card */}
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={defaultCenter}
        zoom={13}
        options={mapOptions}
        onLoad={(map) => {
          mapRef.current = map;
        }}
        onClick={() => setSelectedLocation(null)}
      >
        {locations.map((loc) => (
          <Marker
            key={loc.id}
            position={{ lat: loc.lat, lng: loc.lng }}
            icon={{
              url: getPinIcon(loc.health),
              scaledSize: new window.google.maps.Size(28, 36),
              anchor: new window.google.maps.Point(14, 36),
            }}
            onClick={() => handleMarkerClick(loc)}
          />
        ))}
      </GoogleMap>

      {/* Detail preview overlay inside map container */}
      {selectedLocation && (
        <LocationPreview
          location={selectedLocation}
          onViewDetail={onViewDetail}
        />
      )}
    </Card>
  );
}
