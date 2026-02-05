import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
// Google Maps API integration
import { GoogleMap, Marker, useJsApiLoader, Autocomplete } from "@react-google-maps/api";
import { MousePointer2, Loader2 } from "lucide-react";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { darkMapStyle } from "../../app/(main)/core/tickets/[ticket_id]/lib/ticket-details-utils";

export interface LocationValue {
  lat: number;
  lng: number;
  address: string;
}

interface LocationPickerProps {
  value: LocationValue | null;
  onChange: (value: LocationValue | null) => void;
  label?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
}

const containerStyle = {
  width: "100%",
  height: "290px",
};

export const LocationPicker: React.FC<LocationPickerProps> = ({
  value,
  onChange,
  label = "Location",
  required = false,
  placeholder = "Search address or drop pin",
  className,
}) => {
  // Local UI state
  const [input, setInput] = React.useState<string>(value?.address || "");
  const [error, setError] = React.useState<string | null>(null);
  const [mapCenter, setMapCenter] = React.useState<{ lat: number; lng: number }>(
    value ? { lat: value.lat, lng: value.lng } : { lat: 28.6139, lng: 77.209 }
  ); // Default: Delhi
  const [locating, setLocating] = React.useState(false);

  // Refs to avoid re-creating objects
  const mapRef = React.useRef<google.maps.Map | null>(null);
  const geocoderRef = React.useRef<google.maps.Geocoder | null>(null);
  const autocompleteRef = React.useRef<google.maps.places.Autocomplete | null>(null);

  // Load Google Maps JS API
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: ["places"],
  });

  // Use global theme mode from preferences store
  const themeMode = usePreferencesStore((s) => s.themeMode);

  // Memoize map options for performance and consistency
  const mapOptions = React.useMemo<google.maps.MapOptions>(() => ({
    styles: themeMode === "dark" ? darkMapStyle : undefined,
    disableDefaultUI: false,
    clickableIcons: false,
    gestureHandling: "greedy",
  }), [themeMode]);

  // Initialize geocoder once when maps loaded
  React.useEffect(() => {
    if (isLoaded && window.google && !geocoderRef.current) {
      geocoderRef.current = new window.google.maps.Geocoder();
    }
  }, [isLoaded]);

  // Sync local input + map center when external `value` changes
  React.useEffect(() => {
    if (value) {
      setInput(value.address || "");
      setMapCenter({ lat: value.lat, lng: value.lng });
    }
  }, [value]);

  // On mount: get user location ONLY after Google Maps is fully loaded
  React.useEffect(() => {
    if (!isLoaded) return;

    if (!value && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setMapCenter({ lat: latitude, lng: longitude });

          if (geocoderRef.current) {
            geocoderRef.current.geocode(
              { location: { lat: latitude, lng: longitude } },
              (results, status) => {
                if (status === "OK" && results && results[0]) {
                  const address = results[0].formatted_address;
                  setInput(address);
                  onChange({ lat: latitude, lng: longitude, address });
                  setError(null);
                } else {
                  onChange({ lat: latitude, lng: longitude, address: "" });
                }
              }
            );
          }
        },
        () => {
          /* permission denied - do nothing */
        }
      );
    }
  }, [isLoaded]);

  // Autocomplete: exposed handlers
  const handleAutocompleteLoad = React.useCallback((ac: google.maps.places.Autocomplete) => {
    autocompleteRef.current = ac;
  }, []);

  const handlePlaceChanged = React.useCallback(() => {
    const ac = autocompleteRef.current;
    if (!ac) return;
    const place = ac.getPlace();
    if (place && place.geometry && place.geometry.location) {
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      const address = place.formatted_address || input;
      setMapCenter({ lat, lng });
      setInput(address);
      onChange({ lat, lng, address });
      setError(null);
      if (mapRef.current) mapRef.current.panTo({ lat, lng });
    } else {
      setError("Invalid address selected.");
    }
  }, [input, onChange]);

  // Reverse geocode when marker moved or map clicked
  const reverseGeocodeAndUpdate = React.useCallback((lat: number, lng: number) => {
    const geocoder = geocoderRef.current;
    if (geocoder) {
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === "OK" && results && results[0]) {
          const address = results[0].formatted_address;
          setInput(address);
          onChange({ lat, lng, address });
          setError(null);
        } else {
          onChange({ lat, lng, address: "" });
          setError("Could not fetch address.");
        }
      });
    } else {
      onChange({ lat, lng, address: "" });
    }
  }, [onChange]);

  const handleMarkerDragEnd = React.useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      reverseGeocodeAndUpdate(lat, lng);
    }
  }, [reverseGeocodeAndUpdate]);

  const handleMapClick = React.useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      reverseGeocodeAndUpdate(lat, lng);
    }
  }, [reverseGeocodeAndUpdate]);

  // Validation on blur
  const handleBlur = React.useCallback(() => {
    if (required && !input) {
      setError("Location is required.");
    } else {
      setError(null);
    }
  }, [required, input]);

  // Recenter to user's current position (keeping behavior exactly the same)
  const handleRecenter = React.useCallback(() => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          if (mapRef.current) {
            mapRef.current.panTo({ lat: latitude, lng: longitude });
          }
          setMapCenter({ lat: latitude, lng: longitude });

          const geocoder = geocoderRef.current || (window.google && new window.google.maps.Geocoder());
          if (geocoder) {
            geocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results, status) => {
              if (status === "OK" && results && results[0]) {
                setInput(results[0].formatted_address);
                onChange({ lat: latitude, lng: longitude, address: results[0].formatted_address });
              } else {
                onChange({ lat: latitude, lng: longitude, address: "" });
              }
              setLocating(false);
            });
          } else {
            onChange({ lat: latitude, lng: longitude, address: "" });
            setLocating(false);
          }
        },
        () => setLocating(false),
        { enableHighAccuracy: true }
      );
    } else {
      setLocating(false);
    }
  }, [onChange]);

  // Clear location
  const handleClear = React.useCallback(() => {
    setInput("");
    onChange(null);
    setError(null);
  }, [onChange]);

  return (
    <div className={cn("space-y-1", className)}>
      <Label className="text-sm font-medium">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>

      {isLoaded ? (
        <div className="flex flex-col gap-2">
          <Autocomplete
            onLoad={handleAutocompleteLoad}
            onPlaceChanged={handlePlaceChanged}
          >
            <Input
              value={input}
              onChange={e => {
                const newValue = e.target.value;
                setInput(newValue);
                // If input is manually cleared, update parent location state
                if (!newValue.trim() && value) {
                  onChange(null);
                  setError(null);
                }
              }}
              onBlur={handleBlur}
              placeholder={placeholder}
              className={error ? "border-destructive" : "h-10"}
            />
          </Autocomplete>

          <Button
            variant="outline"
            size="sm"
            className="mt-0 self-end"
            onClick={handleClear}
          >
            Clear Location
          </Button>
          <div className="relative rounded-2xl overflow-hidden">
            <GoogleMap
              mapContainerStyle={containerStyle}
              center={mapCenter}
              zoom={13}
              options={mapOptions}
              onLoad={map => {
                mapRef.current = map;
              }}
              onClick={handleMapClick}
            >
              <Marker
                position={value ? { lat: value.lat, lng: value.lng } : mapCenter}
                draggable
                onDragEnd={handleMarkerDragEnd}
              />
            </GoogleMap>

            {/* Floating recenter button (clean icon, no large background) */}
            <button
              type="button"
              className="fixed md:absolute top-16 right-3 z-[9999] p-2 rounded-full shadow-lg focus:outline-none transition-colors duration-200"
              title="Go to my location"
              aria-label="Go to my location"
              onClick={handleRecenter}
              disabled={locating}
              style={{
                color: themeMode === "dark" ? "#fff" : "#222",
                background: themeMode === "dark" ? "rgba(30,30,30,0.7)" : "rgba(255,255,255,0.7)"
              }}
            >
              {locating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <MousePointer2 className="w-6 h-6 rotate-90" />
              )}
            </button>
          </div>

          {error && <div className="text-xs text-destructive mt-1">{error}</div>}
        </div>
      ) : (
        <div className="text-xs text-muted-foreground">Loading map...</div>
      )}
    </div>
  );
};

export default LocationPicker;
