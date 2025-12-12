import { LocationValue } from "@/components/ui/location-picker";

export interface StructuredLocationAddress {
  location_name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  latitude: number;
  longitude: number;
}

export async function geocodeAddress(address: string): Promise<{
  lat: number;
  lng: number;
  structured: Partial<StructuredLocationAddress>;
} | null> {
  if (!window.google || !window.google.maps) return null;
  return new Promise((resolve) => {
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      if (status === "OK" && results && results[0]) {
        const loc = results[0].geometry.location;
        const lat = loc.lat();
        const lng = loc.lng();
        // Parse address components
        const components = results[0].address_components || [];
        const get = (type: string) => {
          const comp = components.find((c) => c.types.includes(type));
          return comp ? comp.long_name : "";
        };
        resolve({
          lat,
          lng,
          structured: {
            location_name: get("premise") || get("sublocality") || get("locality") || "",
            line1: get("route") || get("sublocality") || get("locality") || "",
            line2: "",
            city: get("locality") || get("administrative_area_level_2") || "",
            state: get("administrative_area_level_1") || "",
            country: get("country") || "",
            pincode: get("postal_code") || "",
            latitude: lat,
            longitude: lng,
          },
        });
      } else {
        resolve(null);
      }
    });
  });
}
