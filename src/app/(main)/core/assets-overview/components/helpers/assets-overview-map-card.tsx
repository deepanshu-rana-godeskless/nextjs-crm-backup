"use client";

import { useEffect, useState } from "react";
import { GoogleMap, useJsApiLoader, OverlayViewF } from "@react-google-maps/api";
import { MapPin, Warehouse, Package, Navigation } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { MAP_MARKERS, FEATURED_LOCATION } from "../../lib/assets-overview-data";

const containerStyle = { width: "100%", height: "100%" };

const darkMapStyle = [
    { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a7d" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
];

const DEFAULT_CENTER = { lat: 22.5, lng: 78.5 };

export function AssetsOverviewMapCard() {
    const themeMode = usePreferencesStore((s) => s.themeMode);
    const [map, setMap] = useState<google.maps.Map | null>(null);

    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
        libraries: ["places"],
    });

    useEffect(() => {
        if (!map || MAP_MARKERS.length === 0) return;
        const bounds = new google.maps.LatLngBounds();
        MAP_MARKERS.forEach((m) => bounds.extend({ lat: m.lat, lng: m.lng }));
        map.fitBounds(bounds, 50);
    }, [map]);

    if (!isLoaded) {
        return (
            <Card className="flex flex-col h-full">
                <CardHeader className="pb-1 pt-3 px-3">
                    <CardTitle className="flex items-center gap-2 text-xs">
                        <MapPin className="h-3.5 w-3.5" /> Inventory Map View
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 p-0">
                    <Skeleton className="h-full w-full rounded-b-xl" />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="flex flex-col h-full overflow-hidden">
            <CardHeader className="pb-1 pt-3 px-3">
                <CardTitle className="flex items-center gap-2 text-xs">
                    <MapPin className="h-3.5 w-3.5" /> Inventory Map View
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0 relative">
                <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={DEFAULT_CENTER}
                    zoom={5}
                    onLoad={setMap}
                    options={{
                        disableDefaultUI: true,
                        zoomControl: true,
                        styles: themeMode === "dark" ? darkMapStyle : undefined,
                    }}
                >
                    {MAP_MARKERS.map((marker) => (
                        <OverlayViewF
                            key={marker.id}
                            position={{ lat: marker.lat, lng: marker.lng }}
                            mapPaneName="overlayMouseTarget"
                        >
                            <div className="flex flex-col items-center -translate-x-1/2 -translate-y-full">
                                <div
                                    className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-md whitespace-nowrap"
                                    style={{ backgroundColor: marker.color }}
                                >
                                    $ {marker.value.toLocaleString()}
                                </div>
                                <div
                                    className="w-2 h-2 rounded-full mt-0.5"
                                    style={{ backgroundColor: marker.color }}
                                />
                            </div>
                        </OverlayViewF>
                    ))}
                </GoogleMap>

                {/* Featured location card overlay */}
                <div className="absolute bottom-2 left-2 right-2 bg-background/95 backdrop-blur-sm rounded-lg p-3 shadow-lg border">
                    <div className="flex gap-3">
                        <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                            <Warehouse className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <p className="text-sm font-semibold truncate">
                                {FEATURED_LOCATION.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                                {FEATURED_LOCATION.address}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground">
                                <span className="flex items-center gap-0.5">
                                    <Package className="h-3 w-3" />{" "}
                                    {FEATURED_LOCATION.warehouses} Warehouses
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-0.5">
                                    <Package className="h-3 w-3" />{" "}
                                    {FEATURED_LOCATION.items} Items
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-0.5">
                                    <Navigation className="h-3 w-3" />{" "}
                                    {FEATURED_LOCATION.distance}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
