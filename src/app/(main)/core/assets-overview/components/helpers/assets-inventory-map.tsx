"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { darkMapStyle } from "@/app/(main)/core/tickets/[ticket_id]/lib/ticket-details-utils";
import { MapPin, ChevronRight, Maximize } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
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
    lat: 28.6232,
    lng: 77.2178,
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
    lat: 28.6248,
    lng: 77.2195,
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
    lat: 28.6255,
    lng: 77.2168,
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
    lat: 28.6222,
    lng: 77.2208,
    health: "healthy",
    totalAssets: 31,
    activeAssets: 31,
    lastActivity: "1h ago",
    image: "/fieldlink/assets/locations/greenfield.png",
  },
];

// ──────────── Map Config ────────────

const containerStyle = {
  width: "100%",
  height: "100%",
};

const defaultCenter = {
  lat: 28.624,
  lng: 77.2188,
};

// ──────────── Label Marker SVG Generator ────────────

function getLabelMarker(
  label: string,
  isSelected: boolean,
  isDark: boolean
) {
  const bgColor = isSelected ? "#7c3aed" : isDark ? "#27272a" : "#ffffff";
  const textColor = isSelected ? "#ffffff" : isDark ? "#fafafa" : "#18181b";
  const borderColor = isSelected ? "#6d28d9" : isDark ? "#3f3f46" : "#d4d4d8";
  const dotColor = isDark ? "#fafafa" : "#18181b";

  const charWidth = 7.2;
  const horizontalPad = 24;
  const bubbleW = Math.max(label.length * charWidth + horizontalPad, 44);
  const bubbleH = 30;
  const bubbleRx = bubbleH / 2;
  const arrowH = 6;
  const dotGap = 4;
  const dotR = 3.5;
  const svgW = bubbleW + 8;
  const svgH = bubbleH + arrowH + dotGap + dotR * 2 + 4;
  const cx = svgW / 2;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">
<rect x="4" y="2" width="${bubbleW}" height="${bubbleH}" rx="${bubbleRx}" fill="${bgColor}" stroke="${borderColor}" stroke-width="0.75"/>
<polygon points="${cx - 4},${bubbleH + 1} ${cx},${bubbleH + arrowH + 1} ${cx + 4},${bubbleH + 1}" fill="${bgColor}"/>
<circle cx="${cx}" cy="${svgH - dotR - 1}" r="${dotR}" fill="${dotColor}"/>
<text x="${cx}" y="${bubbleH / 2 + 6}" text-anchor="middle" font-size="12" font-weight="600" fill="${textColor}" font-family="system-ui,-apple-system,sans-serif">${label}</text>
</svg>`;

  const url = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  return { url, width: svgW, height: svgH, anchorX: cx, anchorY: svgH };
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
          {/* <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Box className="w-3 h-3" />
              {location.totalAssets}
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Last active {location.lastActivity}
            </span>
          </div> */}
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
  const [expanded, setExpanded] = React.useState(false);
  const mapRef = React.useRef<google.maps.Map | null>(null);
  const dialogMapRef = React.useRef<google.maps.Map | null>(null);
  const isDark = themeMode === "dark";

  const renderMarkers = (
    mapRefToUse: React.MutableRefObject<google.maps.Map | null>
  ) =>
    locations.map((loc) => {
      const marker = getLabelMarker(
        String(loc.totalAssets),
        selectedLocation?.id === loc.id,
        isDark
      );
      return (
        <Marker
          key={loc.id}
          position={{ lat: loc.lat, lng: loc.lng }}
          icon={{
            url: marker.url,
            scaledSize: new window.google.maps.Size(marker.width, marker.height),
            anchor: new window.google.maps.Point(marker.anchorX, marker.anchorY),
          }}
          onClick={() => {
            setSelectedLocation(loc);
            mapRefToUse.current?.panTo({ lat: loc.lat, lng: loc.lng });
          }}
        />
      );
    });

  if (!isLoaded) {
    return (
      <Card className="flex items-center justify-center h-full min-h-[160px] text-muted-foreground text-xs">
        Loading map…
      </Card>
    );
  }

  return (
    <>
      <Card className="h-full py-0 min-h-[160px] overflow-hidden relative rounded-xl">
        {/* Locations badge */}
        <div className="absolute top-5 left-3 z-10">
          <Badge
            variant="outline"
            className="bg-background/90 backdrop-blur-sm text-sm font-semibold gap-1.5 rounded-sm px-3 py-1 shadow-sm"
          >
            <MapPin className="w-6.5 h-6.5" />
            Inventory Map View
          </Badge>
        </div>

        {/* Expand button */}
        <div className="absolute top-5 right-3 z-10">
          <Button
            variant="outline"
            size="icon"
            className="size-8 bg-background/80 backdrop-blur-sm shadow-sm rounded-lg"
            onClick={() => setExpanded(true)}
          >
            <Maximize className="size-4.5" />
          </Button>
        </div>

        {/* Google Map filling entire card */}
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={defaultCenter}
          zoom={16}
          options={mapOptions}
          onLoad={(map) => {
            mapRef.current = map;
          }}
          onClick={() => setSelectedLocation(null)}
        >
          {renderMarkers(mapRef)}
        </GoogleMap>

        {/* Detail preview overlay inside map container */}
        {selectedLocation && (
          <LocationPreview
            location={selectedLocation}
            onViewDetail={onViewDetail}
          />
        )}
      </Card>

      {/* Expanded map dialog */}
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="sm:max-w-6xl h-[80vh] p-0 overflow-hidden gap-0 rounded-xl">
          <DialogTitle className="sr-only">Locations Map</DialogTitle>
          <div className="relative w-full h-full">
            <GoogleMap
              mapContainerStyle={containerStyle}
              center={
                selectedLocation
                  ? { lat: selectedLocation.lat, lng: selectedLocation.lng }
                  : defaultCenter
              }
              zoom={16}
              options={mapOptions}
              onLoad={(map) => {
                dialogMapRef.current = map;
              }}
              onClick={() => setSelectedLocation(null)}
            >
              {renderMarkers(dialogMapRef)}
            </GoogleMap>
            {selectedLocation && (
              <LocationPreview
                location={selectedLocation}
                onViewDetail={onViewDetail}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
