"use client";

import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
// import { MapPin, Radius, Ruler } from "lucide-react";
import { cn } from "@/lib/utils";
import { AlertCircle, LocateFixed, MapPin, Radar, Route, SeparatorVertical } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type Props = {
  value: any;
  onChange: (v: any) => void;
};

export default function TrackingLocationMaps({ value, onChange }: Props) {
  return (
    <div className="py-6 border-b last:border-b-0">
      <div className="flex flex-col md:flex-row md:items-start gap-6">
        {/* ================= LEFT COLUMN ================= */}
        <div className="flex-shrink-0 md:w-1/3">
          <h3 className="text-base font-semibold mb-2">
            Location Tracking & Maps
          </h3>
          <p className="text-sm text-muted-foreground">
            Configure how technician locations, maps, and distance calculations
            behave in the mobile application.
          </p>

          {/* Notes */}
          {/* <div className="mt-6 p-3 rounded-md bg-muted/40 border">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong>Note:</strong> Location tracking settings affect technician
              visibility, route calculation, and distance-based logic. Changes
              apply to new sessions after saving.
            </p>
          </div> */}
          <div className="mt-6 p-3 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800">
            <div className="text-xs text-yellow-700 dark:text-yellow-400 space-y-1">
              <p className="font-medium mb-2">Note:</p>
              <div className="mb-2 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                <span>
                  Location tracking settings affect technician
                  visibility, route calculation, and distance-based logic. Changes
                  apply to new sessions after saving.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN ================= */}
        <div className="flex-1 space-y-1 sm:pl-6">
          {/* Maps Toggle */}
          <div className="flex items-start justify-between gap-4 py-2">
            <div className="flex items-start justify-between gap-4 py-2">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                {/* The Icon */}
                <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />

                <div className="flex-1 min-w-0">
                  <Label className="text-sm font-medium block">
                    Maps
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    Enable map visibility and route visualization for technicians.
                  </p>
                </div>
              </div>
            </div>

            <Switch
              checked={value.map_enabled}
              onCheckedChange={(checked) =>
                onChange({ ...value, map_enabled: checked })
              }
            />
          </div>

          {/* Geofence Toggle */}
          <div className="flex items-start justify-between gap-1 py-2">
            {/* <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="flex-1 min-w-0">
                <Label className="text-sm font-medium block">
                  Geofence
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Restrict job actions based on technician proximity.
                </p>
              </div>
            </div> */}
            <div className="flex items-start justify-between gap-4 py-2">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                {/* The Icon */}
                <Radar className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <Label className="text-sm font-medium block">
                    Geofence
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    Restrict job actions based on technician proximity.
                  </p>
                </div>
              </div>
            </div>
            <Switch
              checked={value.is_geofence_enabled}
              onCheckedChange={(checked) =>
                onChange({ ...value, is_geofence_enabled: checked })
              }
              className="flex-shrink-0"
            />
          </div>

          {/* Geofence Radius (Indented child like Notifications UI) */}
          {value.is_geofence_enabled && (
            <div className="ml-8 pl-3 border-l-2 border-muted-foreground/20">
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  className="w-24"
                  min="0"
                  value={value.geofence_enabled.geofence_radius}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      geofence_enabled: {
                        geofence_radius: Number(e.target.value),
                      },
                    })
                  }
                />
                <span className="text-sm text-muted-foreground">
                  meters (geofence radius)
                </span>
              </div>
            </div>
          )}



          {/* Distance Parameter */}
          <div className="space-y-3">

            <div className="flex items-start justify-between gap-4 py-2">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                {/* The Icon */}
                <Route className="h-4 w-4 text-muted text-primary mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <Label className="text-sm font-medium block">
                    Distance Parameter
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    Choose the unit used for distance calculations.

                  </p>
                </div>
              </div>
            </div>
            <div className="border-l-2 ml-8">
              <RadioGroup
                value={value.distance_parameter.is_km ? "km" : "miles"}
                onValueChange={(val) =>
                  onChange({
                    ...value,
                    distance_parameter: {
                      is_km: val === "km",
                      is_miles: val === "miles",
                    },
                  })
                }
                className="flex flex-col gap-4 ml-4 "
              >
                {/* KM */}
                <div className="flex items-center justify-between">
                  <Label htmlFor="km" className="text-sm font-medium">
                    Km
                  </Label>
                  <RadioGroupItem value="km" id="km" className="border-2 border-muted-foreground data-[state=checked]:border-primary" />
                </div>

                {/* MILES */}
                <div className="flex items-center justify-between">
                  <Label htmlFor="miles" className="text-sm font-medium">
                    Miles
                  </Label>
                  <RadioGroupItem value="miles" id="miles" className="border-2 border-muted-foreground data-[state=checked]:border-primary" />
                </div>
              </RadioGroup>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
