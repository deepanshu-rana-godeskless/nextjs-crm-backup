"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type Props = {
  isCalendarEnabled: boolean;
  calendarSync: {
    is_google_sync: boolean;
    is_outlook_sync: boolean;
  };
  userLicense: boolean;

  onCalendarEnableChange: (v: boolean) => void;
  onCalendarSyncChange: (v: Props["calendarSync"]) => void;
  onLicenseChange: (v: boolean) => void;
};

export default function AddOns({
  isCalendarEnabled,
  calendarSync,
  userLicense,
  onCalendarEnableChange,
  onCalendarSyncChange,
  onLicenseChange,
}: Props) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Add-ons</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* =====================
            CALENDAR SYNC
           ===================== */}
        <div className="flex items-center justify-between gap-4">
          <Label className="font-medium">Calendar Sync</Label>
          <Switch
            checked={isCalendarEnabled}
            onCheckedChange={(checked) =>
              onCalendarEnableChange(!!checked)
            }
          />
        </div>

        {/* Child options */}
        {isCalendarEnabled && (
          <div className="ml-4 space-y-3 border-l pl-4">
            <div className="flex items-center justify-between gap-4">
              <Label>Gmail Sync</Label>
              <Switch
                checked={calendarSync.is_google_sync}
                onCheckedChange={(checked) =>
                  onCalendarSyncChange({
                    ...calendarSync,
                    is_google_sync: !!checked,
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <Label>Outlook Sync</Label>
              <Switch
                checked={calendarSync.is_outlook_sync}
                onCheckedChange={(checked) =>
                  onCalendarSyncChange({
                    ...calendarSync,
                    is_outlook_sync: !!checked,
                  })
                }
              />
            </div>
          </div>
        )}

        <Separator />

            {/* EULA */}
        <div className="flex items-center justify-between gap-4">
          <Label>End User License Agreement</Label>
          <Switch
            checked={userLicense}
            onCheckedChange={(checked) => onLicenseChange(!!checked)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
