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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
  /** Short label shown on the map marker bubble */
  mapLabel: string;
  /** Matching location ID in the Inventory by Location table */
  inventoryLocationId?: string;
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
    name: "Mesa Convention Center Polling Booth",
    address: "263 N Center St, Mesa, AZ 85201",
    lat: 33.4152,
    lng: -111.8315,
    health: "healthy",
    totalAssets: 24,
    activeAssets: 24,
    mapLabel: "Mesa Booth",
    inventoryLocationId: "li-2",
    lastActivity: "2h ago",
    image: "/fieldlink/assets/locations/acme.png",
  },
  {
    id: "loc-2",
    name: "Chandler City Hall Polling Booth",
    address: "175 S Arizona Ave, Chandler, AZ 85225",
    lat: 33.3062,
    lng: -111.8413,
    health: "warning",
    totalAssets: 18,
    activeAssets: 15,
    inMaintenance: 3,
    noCheckInDays: 62,
    mapLabel: "Chandler Booth",
    inventoryLocationId: "li-5",
    lastActivity: "6h ago",
    image: "/fieldlink/assets/locations/miner.png",
  },
  {
    id: "loc-3",
    name: "Ford F-150 Lightning — Unit 7",
    address: "Roaming · Last seen: Scottsdale Rd & Shea Blvd",
    lat: 33.5811,
    lng: -111.926,
    health: "critical",
    totalAssets: 12,
    activeAssets: 3,
    faultyAssets: 9,
    inRepair: 2,
    mapLabel: "F-150 #7",
    inventoryLocationId: "li-3",
    lastActivity: "3d ago",
    image: "/fieldlink/assets/locations/techvista.png",
  },
  {
    id: "loc-4",
    name: "Tempe Community Center Polling Booth",
    address: "3500 S Rural Rd, Tempe, AZ 85282",
    lat: 33.3942,
    lng: -111.9261,
    health: "healthy",
    totalAssets: 31,
    activeAssets: 31,
    mapLabel: "Tempe Booth",
    inventoryLocationId: "li-4",
    lastActivity: "1h ago",
    image: "/fieldlink/assets/locations/greenfield.png",
  },
  {
    id: "loc-5",
    name: "Chevrolet Silverado 1500 — Unit 3",
    address: "Roaming · Last seen: W Camelback Rd & I-17",
    lat: 33.5095,
    lng: -112.0741,
    health: "healthy",
    totalAssets: 8,
    activeAssets: 8,
    mapLabel: "Silverado #3",
    inventoryLocationId: "li-1",
    lastActivity: "45m ago",
    image: "/fieldlink/assets/locations/acme.png",
  },
  {
    id: "loc-6",
    name: "Gilbert Regional Park Polling Booth",
    address: "3005 E Queen Creek Rd, Gilbert, AZ 85298",
    lat: 33.2461,
    lng: -111.7563,
    health: "warning",
    totalAssets: 14,
    activeAssets: 11,
    inMaintenance: 3,
    noCheckInDays: 30,
    mapLabel: "Gilbert Booth",
    inventoryLocationId: "li-6",
    lastActivity: "4h ago",
    image: "/fieldlink/assets/locations/miner.png",
  },
  {
    id: "loc-7",
    name: "Ram 1500 TRX — Unit 12",
    address: "Roaming · Last seen: N Pima Rd & E Pinnacle Peak",
    lat: 33.7282,
    lng: -111.8895,
    health: "healthy",
    totalAssets: 6,
    activeAssets: 6,
    mapLabel: "Ram TRX #12",
    inventoryLocationId: "li-7",
    lastActivity: "20m ago",
    image: "/fieldlink/assets/locations/greenfield.png",
  },
  {
    id: "loc-8",
    name: "Surprise Recreation Campus Polling Booth",
    address: "15960 N Bullard Ave, Surprise, AZ 85374",
    lat: 33.6292,
    lng: -112.3679,
    health: "critical",
    totalAssets: 10,
    activeAssets: 4,
    faultyAssets: 6,
    inRepair: 3,
    mapLabel: "Surprise Booth",
    inventoryLocationId: "li-8",
    lastActivity: "1d ago",
    image: "/fieldlink/assets/locations/techvista.png",
  },
];

// ──────────── Map Config ────────────

const containerStyle = {
  width: "100%",
  height: "100%",
};

const defaultCenter = {
  lat: 33.4484,
  lng: -112.074,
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
  onViewLocationInventory,
}: {
  location: CustomerLocation;
  onViewDetail?: (customerId: string) => void;
  onViewLocationInventory?: (inventoryLocationId: string) => void;
}) {
  const healthSignal = getHealthSignal(location);

  return (
    <div
      className="absolute bottom-3 left-3 right-3 z-10 animate-in fade-in slide-in-from-bottom-2 duration-200"
      style={{ pointerEvents: "auto" }}
    >
      <div
        className="w-full flex items-center gap-3 bg-background rounded-xl shadow-lg p-3 text-left hover:shadow-xl transition-shadow border"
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
        </div>

        {/* Chevron — navigates to inventory table */}
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="flex-shrink-0 p-1.5 -m-1 rounded-md hover:bg-muted transition-colors cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (location.inventoryLocationId) {
                    onViewLocationInventory?.(location.inventoryLocationId);
                  }
                }}
                aria-label="View location inventory"
              >
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              View Inventory
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}

// ──────────── Main Component ────────────

interface AssetsInventoryMapProps {
  locations?: CustomerLocation[];
  onViewDetail?: (customerId: string) => void;
  onViewLocationInventory?: (inventoryLocationId: string) => void;
}

export function AssetsInventoryMap({
  locations = DEMO_LOCATIONS,
  onViewDetail,
  onViewLocationInventory,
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
        loc.mapLabel,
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
      <Card className="h-full py-0 min-h-[160px] overflow-hidden relative rounded-sm">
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
          zoom={9}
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
            onViewLocationInventory={onViewLocationInventory}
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
              zoom={9}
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
                onViewLocationInventory={onViewLocationInventory}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
