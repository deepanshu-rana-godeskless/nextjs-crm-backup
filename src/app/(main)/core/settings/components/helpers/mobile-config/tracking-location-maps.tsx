"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { MobileConfig } from "../../../types/mobile-config";

type Props = {
  value: MobileConfig["location_tracking"];
  onChange: (val: MobileConfig["location_tracking"]) => void;
};

export default function TrackingLocationMaps({ value, onChange }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Location Tracking and Maps</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Maps & Geofence */}
        <div className="flex flex-col gap-4">
          {/* Maps Toggle */}
          <div className="flex items-center justify-between gap-4">
            <Label className="cursor-pointer">Maps</Label>
            <Switch
              checked={value.map_enabled}
              onCheckedChange={(checked) =>
                onChange({ ...value, map_enabled: checked })
              }
            />
          </div>

          {/* Geofence Toggle */}
          <div className="flex items-center justify-between gap-4">
            <Label className="cursor-pointer">Geofence</Label>
            <Switch
              checked={value.is_geofence_enabled}
              onCheckedChange={(checked) =>
                onChange({ ...value, is_geofence_enabled: checked })
              }
            />
          </div>

          {/* Geofence Radius */}
          {value.is_geofence_enabled && (
            <div className="flex items-center gap-3 pl-4">
              <Input
                type="number"
                className="w-24"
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
              <span className="text-sm text-muted-foreground">meters</span>
            </div>
          )}
        </div>


        <Separator />

        {/* Distance Parameter */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Distance Parameter</Label>

          <RadioGroup
            className="flex gap-6"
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
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="km" />
              <Label>Km</Label>
            </div>

            <div className="flex items-center space-x-2">
              <RadioGroupItem value="miles" />
              <Label>Miles</Label>
            </div>
          </RadioGroup>
        </div>
      </CardContent>
    </Card>
  );
}
